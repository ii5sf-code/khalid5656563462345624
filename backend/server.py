from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timedelta, date
from enum import Enum
from passlib.context import CryptContext
from jose import JWTError, jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

MONGO_URL = os.environ['MONGO_URL']
DB_NAME = os.environ['DB_NAME']
SECRET_KEY = os.getenv("SECRET_KEY", "supersecretkey")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30000

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

app = FastAPI()
api_router = APIRouter(prefix="/api")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    logger.error(f"Validation Error: {exc.errors()} - Body: {exc.body}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": exc.errors(), "body": str(exc.body)},
    )

class SubscriptionTier(str, Enum):
    BASIC = "Basic"
    BASIC_PLUS = "Basic Plus"
    VIP = "VIP"
    SUPER_VIP = "Super VIP"

class SwipeAction(str, Enum):
    LIKE = "like"
    PASS = "pass"

class Preferences(BaseModel):
    age_min: int = 18
    age_max: int = 100
    preferred_religions: List[str] = []
    preferred_sects: List[str] = []
    preferred_countries: List[str] = [] 
    preferred_nationalities: List[str] = []

class UserBase(BaseModel):
    email: EmailStr
    name: str
    dob: Optional[str] = None # ISO Date YYYY-MM-DD
    age: int
    gender: str 
    
    # Location
    country: Optional[str] = "Unknown"
    city: Optional[str] = "Unknown"
    nationality: Optional[str] = None
    
    # Faith
    religion: str 
    sect: str 
    practising_level: Optional[str] = None
    prayer_frequency: Optional[str] = None
    
    # Marital & Family
    marital_status: str 
    marriage_type: Optional[str] = None
    has_children: Optional[str] = None
    looking_for: str = "Marriage"
    future_plans: Optional[str] = None
    
    # Appearance
    height: Optional[int] = None
    weight: Optional[int] = None
    skin_tone: Optional[str] = None
    
    # Health
    health_status: Optional[str] = None
    
    # Work & Education
    employment: Optional[str] = None
    job_title: Optional[str] = None
    education: Optional[str] = None
    
    # Personality & Lifestyle
    personality: Optional[str] = None
    languages: List[str] = []
    interests: List[str] = []
    bio: Optional[str] = None
    
    # Lifestyle (NEW)
    smoking: Optional[str] = None
    drinking: Optional[str] = None
    halal_food: Optional[str] = None
    hijab: Optional[str] = None
    religious_commitment: Optional[str] = None
    good_character: List[str] = []
    personality_traits: List[str] = []
    
    # Media
    photos: List[str] = [] 
    
    # Subscription
    subscription_tier: str = "Super VIP" 
    is_trial: bool = True
    subscription_expiry: datetime = Field(default_factory=lambda: datetime.utcnow() + timedelta(days=3))

    preferences: Optional[Preferences] = None

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    nationality: Optional[str] = None
    
    # Faith
    practising_level: Optional[str] = None
    prayer_frequency: Optional[str] = None
    
    # Marital & Family
    marital_status: Optional[str] = None
    marriage_type: Optional[str] = None
    has_children: Optional[str] = None
    looking_for: Optional[str] = None
    future_plans: Optional[str] = None
    
    # Appearance
    height: Optional[int] = None
    weight: Optional[int] = None
    skin_tone: Optional[str] = None
    
    # Health
    health_status: Optional[str] = None
    
    # Work & Education
    employment: Optional[str] = None
    job_title: Optional[str] = None
    education: Optional[str] = None
    
    # Personality & Lifestyle
    personality: Optional[str] = None
    languages: Optional[List[str]] = None
    interests: Optional[List[str]] = None
    bio: Optional[str] = None
    
    # Lifestyle (NEW)
    smoking: Optional[str] = None
    drinking: Optional[str] = None
    halal_food: Optional[str] = None
    hijab: Optional[str] = None
    religious_commitment: Optional[str] = None
    good_character: Optional[List[str]] = None
    personality_traits: Optional[List[str]] = None
    
    # Media
    photos: Optional[List[str]] = None
    
    preferences: Optional[Preferences] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: str
    avatar: Optional[str] = None 

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class SwipeRequest(BaseModel):
    target_user_id: str
    action: SwipeAction

class RemoveLikeRequest(BaseModel):
    target_user_id: str

class SwipeResponse(BaseModel):
    match: bool
    target_user: Optional[UserResponse] = None

class Message(BaseModel):
    id: str
    sender_id: str
    receiver_id: str
    content: str
    timestamp: datetime

class SendMessageRequest(BaseModel):
    receiver_id: str
    content: str

class MatchResponse(BaseModel):
    id: str
    user: UserResponse
    last_message: Optional[str] = None
    last_message_time: Optional[datetime] = None

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user_email(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
             raise HTTPException(status_code=401, detail="Invalid token")
        return email
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def check_subscription_status(user: dict):
    if user.get("is_trial") and user.get("subscription_expiry"):
        expiry = user["subscription_expiry"]
        if isinstance(expiry, str):
            try:
                expiry = datetime.fromisoformat(expiry)
            except ValueError:
                pass 
        
        if datetime.utcnow() > expiry:
            await db.users.update_one(
                {"id": user["id"]},
                {"$set": {"subscription_tier": SubscriptionTier.BASIC.value, "is_trial": False}}
            )
            user["subscription_tier"] = SubscriptionTier.BASIC.value
            user["is_trial"] = False
    return user

@api_router.get("/")
async def root():
    return {"message": "HalalVoice API Running"}

@api_router.post("/auth/register", response_model=Token)
async def register(user_in: UserCreate):
    existing_user = await db.users.find_one({"email": user_in.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_password = get_password_hash(user_in.password)
    
    user_dict = user_in.dict()
    user_dict.pop("password")
    user_dict["hashed_password"] = hashed_password
    user_dict["id"] = str(uuid.uuid4())
    user_dict["created_at"] = datetime.utcnow()
    user_dict["subscription_tier"] = SubscriptionTier.SUPER_VIP.value
    user_dict["is_trial"] = True
    user_dict["subscription_expiry"] = datetime.utcnow() + timedelta(days=3)
    
    if not user_dict.get("preferences"):
        user_dict["preferences"] = {
            "age_min": 18,
            "age_max": 100,
            "preferred_religions": [],
            "preferred_sects": [],
            "preferred_countries": [],
            "preferred_nationalities": []
        }

    await db.users.insert_one(user_dict)
    
    access_token = create_access_token(data={"sub": user_dict["email"], "id": user_dict["id"]})
    
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user": user_dict
    }

@api_router.post("/auth/login", response_model=Token)
async def login(user_in: UserLogin):
    user = await db.users.find_one({"email": user_in.email})
    if not user or not verify_password(user_in.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user = await check_subscription_status(user)
    
    access_token = create_access_token(data={"sub": user["email"], "id": user["id"]})
    
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user": user
    }

@api_router.get("/users/me", response_model=UserResponse)
async def read_users_me(token: str):
    email = await get_current_user_email(token)
    user = await db.users.find_one({"email": email})
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    user = await check_subscription_status(user)
    return user

@api_router.put("/users/me", response_model=UserResponse)
async def update_user_me(user_update: UserUpdate, token: str):
    email = await get_current_user_email(token)
    update_data = {k: v for k, v in user_update.dict().items() if v is not None}
    if not update_data:
        user = await db.users.find_one({"email": email})
        return user
    await db.users.update_one({"email": email}, {"$set": update_data})
    user = await db.users.find_one({"email": email})
    return user

@api_router.post("/seed")
async def seed_users():
    count = await db.users.count_documents({})
    if count >= 10:
        return {"message": "Already seeded", "count": count}
    names = ["Ahmed", "Sarah", "Mohammed", "Fatima", "Ali", "Zainab", "Omar", "Aisha", "Yusuf", "Mariam"]
    countries = ["United Kingdom", "United Arab Emirates", "United States", "Egypt", "Canada"]
    cities = ["London", "Dubai", "New York", "Cairo", "Toronto"]
    created_users = []
    
    personality_traits_options = ["Cheerful", "Charming", "Compassionate", "Good Listener", "Confident", "Ambitious", "Calm", "Romantic", "Honest"]
    good_character_options = ["Good Character", "Charity Work", "Family Ties", "Honesty", "Humble"]
    
    for i, name in enumerate(names):
        gender = "Male" if i % 2 == 0 else "Female"
        email = f"{name.lower()}{i}@example.com"
        country = countries[i % len(countries)]
        
        user_dict = {
            "id": str(uuid.uuid4()),
            "email": email,
            "hashed_password": get_password_hash("password123"),
            "name": name,
            "age": 22 + i,
            "dob": "2000-01-01",
            "gender": gender,
            "country": country,
            "city": cities[i % len(cities)],
            "nationality": country, 
            "religion": "Islam",
            "sect": "Sunni",
            "marital_status": "Single",
            "looking_for": "Marriage",
            "interests": ["Travel", "Reading", "Gym", "Coffee"],
            "bio": "Searching for a righteous partner who fears Allah.",
            "practising_level": "Practising",
            "prayer_frequency": "Always",
            # NEW lifestyle fields
            "height": 165 + (i * 3),
            "weight": 60 + (i * 5),
            "skin_tone": ["Fair", "Light", "Medium", "Tan", "Brown"][i % 5],
            "health_status": "Healthy",
            "smoking": "No",
            "drinking": "No",
            "halal_food": "Halal Only",
            "hijab": "Hijabi" if gender == "Female" else None,
            "religious_commitment": "Committed",
            "good_character": good_character_options[:3],
            "personality_traits": personality_traits_options[:4],
            "education": "Bachelor's Degree",
            "employment": "Employed",
            "languages": ["Arabic", "English"],
            # END NEW
            "subscription_tier": SubscriptionTier.BASIC.value,
            "is_trial": False,
            "subscription_expiry": datetime.utcnow(),
            "preferences": {"age_min": 18, "age_max": 50, "preferred_religions": []},
            "photos": [],
            "created_at": datetime.utcnow()
        }
        await db.users.insert_one(user_dict)
        created_users.append(user_dict)
    
    # Create some likes between seeded users to simulate activity
    # Make first 3 users like each other
    for i in range(min(3, len(created_users))):
        for j in range(min(3, len(created_users))):
            if i != j:
                await db.swipes.insert_one({
                    "user_id": created_users[i]["id"],
                    "target_id": created_users[j]["id"],
                    "action": "like",
                    "created_at": datetime.utcnow()
                })
    
    return {"message": "Seeded 10 users with likes"}

@api_router.get("/discover/recommendations", response_model=List[UserResponse])
async def get_recommendations(
    token: str,
    age_min: int = Query(18, ge=18),
    age_max: int = Query(100, le=100),
    country: Optional[str] = Query(None), 
    nationality: Optional[str] = Query(None),
    religion: Optional[str] = Query(None),
    sect: Optional[str] = Query(None)
):
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    if not current_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    swipes = await db.swipes.find({"user_id": current_user["id"]}).to_list(None)
    swiped_ids = [s["target_id"] for s in swipes]
    swiped_ids.append(current_user["id"])
    
    target_gender = "Female" if current_user["gender"] == "Male" else "Male"
    
    query = {
        "id": {"$nin": swiped_ids},
        "gender": target_gender,
        "age": {"$gte": age_min, "$lte": age_max}
    }
    
    if country and country != "ANY":
        query["country"] = country
    
    if nationality and nationality != "ANY":
        query["nationality"] = nationality

    if religion and religion != "ANY":
        query["religion"] = religion
        
    if sect and sect != "ANY":
        query["sect"] = sect

    recommendations = await db.users.find(query).limit(20).to_list(20)
    return recommendations

@api_router.post("/discover/swipe", response_model=SwipeResponse)
async def swipe_user(swipe_req: SwipeRequest, token: str):
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    swipe_doc = {
        "user_id": current_user["id"],
        "target_id": swipe_req.target_user_id,
        "action": swipe_req.action,
        "timestamp": datetime.utcnow()
    }
    await db.swipes.insert_one(swipe_doc)
    is_match = False
    target_user_obj = None
    if swipe_req.action == SwipeAction.LIKE:
        reverse_swipe = await db.swipes.find_one({
            "user_id": swipe_req.target_user_id,
            "target_id": current_user["id"],
            "action": SwipeAction.LIKE
        })
        if reverse_swipe:
            is_match = True
            match_doc = {
                "users": [current_user["id"], swipe_req.target_user_id],
                "created_at": datetime.utcnow(),
                "last_message": None
            }
            await db.matches.insert_one(match_doc)
            target_user = await db.users.find_one({"id": swipe_req.target_user_id})
            target_user_obj = UserResponse(**target_user)
    return {"match": is_match, "target_user": target_user_obj}

@api_router.get("/matches", response_model=List[MatchResponse])
async def get_matches(token: str):
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    matches_cursor = db.matches.find({"users": current_user["id"]})
    matches = await matches_cursor.to_list(100)
    response = []
    for match in matches:
        other_user_id = next(uid for uid in match["users"] if uid != current_user["id"])
        other_user = await db.users.find_one({"id": other_user_id})
        if other_user:
            response.append({
                "id": other_user_id,
                "user": other_user,
                "last_message": match.get("last_message"),
                "last_message_time": match.get("last_message_time")
            })
    return response

# Remove a like (unlike)
@api_router.post("/likes/remove")
async def remove_like(req: RemoveLikeRequest, token: str):
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    # Remove the like swipe
    result = await db.swipes.delete_one({
        "user_id": current_user["id"],
        "target_id": req.target_user_id,
        "action": "like"
    })
    
    # Also remove the match if it exists
    await db.matches.delete_one({
        "users": {"$all": [current_user["id"], req.target_user_id]}
    })
    
    return {"message": "Like removed successfully", "success": result.deleted_count > 0}

# Get users I liked (Premium feature)
@api_router.get("/likes/sent")
async def get_sent_likes(token: str):
    try:
        email = await get_current_user_email(token)
        current_user = await db.users.find_one({"email": email})
        
        if not current_user:
            return {"users": []}
        
        # Get all users I liked - use string value for action
        swipes = await db.swipes.find({
            "user_id": current_user["id"],
            "action": "like"
        }).to_list(100)
        
        logger.info(f"Found {len(swipes)} sent likes by user {current_user['id']}")
        
        user_ids = [s["target_id"] for s in swipes]
        if not user_ids:
            return {"users": []}
            
        users = await db.users.find({"id": {"$in": user_ids}}).to_list(100)
        
        # Convert to proper format with ALL fields
        result = []
        for u in users:
            user_data = {k: v for k, v in u.items() if k != "_id" and k != "hashed_password"}
            user_data["avatar"] = u.get("avatar") or (u.get("photos", [None])[0] if u.get("photos") else None)
            result.append(user_data)
        
        return {"users": result}
    except Exception as e:
        logger.error(f"Error in get_sent_likes: {str(e)}")
        return {"users": []}

# Get users who liked me (Premium feature)
@api_router.get("/likes/received")
async def get_received_likes(token: str):
    try:
        email = await get_current_user_email(token)
        current_user = await db.users.find_one({"email": email})
        
        if not current_user:
            return {"users": []}
        
        # Get all users who liked me - use string value for action
        swipes = await db.swipes.find({
            "target_id": current_user["id"],
            "action": "like"
        }).to_list(100)
        
        logger.info(f"Found {len(swipes)} likes for user {current_user['id']}")
        
        user_ids = [s["user_id"] for s in swipes]
        if not user_ids:
            return {"users": []}
            
        users = await db.users.find({"id": {"$in": user_ids}}).to_list(100)
        
        # Convert to proper format with ALL fields
        result = []
        for u in users:
            user_data = {k: v for k, v in u.items() if k != "_id" and k != "hashed_password"}
            user_data["avatar"] = u.get("avatar") or (u.get("photos", [None])[0] if u.get("photos") else None)
            result.append(user_data)
        
        return {"users": result}
    except Exception as e:
        logger.error(f"Error in get_received_likes: {str(e)}")
        return {"users": []}

@api_router.get("/messages/{user_id}", response_model=List[Message])
async def get_messages(user_id: str, token: str):
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    cursor = db.messages.find({
        "$or": [
            {"sender_id": current_user["id"], "receiver_id": user_id},
            {"sender_id": user_id, "receiver_id": current_user["id"]}
        ]
    }).sort("timestamp", 1)
    messages = await cursor.to_list(500)
    return messages

@api_router.post("/messages", response_model=Message)
async def send_message(msg_req: SendMessageRequest, token: str):
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    # Check message limit for Basic users (3 per day per conversation)
    if current_user.get("subscription_tier") == SubscriptionTier.BASIC.value and not current_user.get("is_trial"):
        today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        match_msg_count = await db.messages.count_documents({
            "sender_id": current_user["id"],
            "receiver_id": msg_req.receiver_id,
            "timestamp": {"$gte": today}
        })
        if match_msg_count >= 3:
            raise HTTPException(
                status_code=403, 
                detail="لقد وصلت للحد الأقصى من الرسائل اليومية (3 رسائل). قم بالترقية للرسائل غير المحدودة!"
            ) 

    # Create match if it doesn't exist (allows messaging without mutual like)
    existing_match = await db.matches.find_one({
        "users": {"$all": [current_user["id"], msg_req.receiver_id]}
    })
    
    if not existing_match:
        match_doc = {
            "users": [current_user["id"], msg_req.receiver_id],
            "created_at": datetime.utcnow(),
            "last_message": msg_req.content,
            "last_message_time": datetime.utcnow()
        }
        await db.matches.insert_one(match_doc)

    msg_doc = {
        "id": str(uuid.uuid4()),
        "sender_id": current_user["id"],
        "receiver_id": msg_req.receiver_id,
        "content": msg_req.content,
        "timestamp": datetime.utcnow()
    }
    await db.messages.insert_one(msg_doc)
    await db.matches.update_one(
        {"users": {"$all": [current_user["id"], msg_req.receiver_id]}},
        {"$set": {"last_message": msg_req.content, "last_message_time": datetime.utcnow()}}
    )
    return msg_doc

# ==================== FAVORITES ====================

class FavoriteRequest(BaseModel):
    user_id: str

@api_router.post("/favorites/add")
async def add_favorite(req: FavoriteRequest, token: str):
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    # Check if already favorited
    existing = await db.favorites.find_one({
        "user_id": current_user["id"],
        "favorite_user_id": req.user_id
    })
    
    if existing:
        return {"message": "Already in favorites", "success": True}
    
    await db.favorites.insert_one({
        "user_id": current_user["id"],
        "favorite_user_id": req.user_id,
        "created_at": datetime.utcnow()
    })
    
    return {"message": "Added to favorites", "success": True}

@api_router.post("/favorites/remove")
async def remove_favorite(req: FavoriteRequest, token: str):
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    await db.favorites.delete_one({
        "user_id": current_user["id"],
        "favorite_user_id": req.user_id
    })
    
    return {"message": "Removed from favorites", "success": True}

@api_router.get("/favorites")
async def get_favorites(token: str):
    try:
        email = await get_current_user_email(token)
        current_user = await db.users.find_one({"email": email})
        
        favorites = await db.favorites.find({
            "user_id": current_user["id"]
        }).to_list(100)
        
        user_ids = [f["favorite_user_id"] for f in favorites]
        if not user_ids:
            return {"users": []}
        
        users = await db.users.find({"id": {"$in": user_ids}}).to_list(100)
        
        # Convert to proper format with ALL fields
        result = []
        for u in users:
            user_data = {k: v for k, v in u.items() if k != "_id" and k != "hashed_password"}
            user_data["avatar"] = u.get("avatar") or (u.get("photos", [None])[0] if u.get("photos") else None)
            result.append(user_data)
        
        return {"users": result}
    except Exception as e:
        logger.error(f"Error in get_favorites: {str(e)}")
        return {"users": []}

# ==================== BLOCK/REPORT ====================

class BlockRequest(BaseModel):
    user_id: str

class ReportRequest(BaseModel):
    user_id: str
    reason: str

@api_router.post("/users/block")
async def block_user(req: BlockRequest, token: str):
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    # Check if already blocked
    existing = await db.blocked.find_one({
        "user_id": current_user["id"],
        "blocked_user_id": req.user_id
    })
    
    if existing:
        return {"message": "User already blocked", "success": True}
    
    await db.blocked.insert_one({
        "user_id": current_user["id"],
        "blocked_user_id": req.user_id,
        "created_at": datetime.utcnow()
    })
    
    # Also remove from matches if exists
    await db.matches.delete_one({
        "users": {"$all": [current_user["id"], req.user_id]}
    })
    
    # Remove from favorites
    await db.favorites.delete_one({
        "user_id": current_user["id"],
        "favorite_user_id": req.user_id
    })
    
    return {"message": "User blocked successfully", "success": True}

@api_router.post("/users/unblock")
async def unblock_user(req: BlockRequest, token: str):
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    await db.blocked.delete_one({
        "user_id": current_user["id"],
        "blocked_user_id": req.user_id
    })
    
    return {"message": "User unblocked", "success": True}

@api_router.get("/users/blocked")
async def get_blocked_users(token: str):
    try:
        email = await get_current_user_email(token)
        current_user = await db.users.find_one({"email": email})
        
        blocked = await db.blocked.find({
            "user_id": current_user["id"]
        }).to_list(100)
        
        user_ids = [b["blocked_user_id"] for b in blocked]
        if not user_ids:
            return {"users": []}
        
        users = await db.users.find({"id": {"$in": user_ids}}).to_list(100)
        
        result = []
        for u in users:
            result.append({
                "id": u.get("id"),
                "name": u.get("name"),
                "avatar": u.get("avatar")
            })
        
        return {"users": result}
    except Exception as e:
        logger.error(f"Error getting blocked users: {str(e)}")
        return {"users": []}

@api_router.post("/users/report")
async def report_user(req: ReportRequest, token: str):
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    await db.reports.insert_one({
        "reporter_id": current_user["id"],
        "reported_user_id": req.user_id,
        "reason": req.reason,
        "created_at": datetime.utcnow(),
        "status": "pending"
    })
    
    return {"message": "Report submitted successfully", "success": True}

# ==================== PAYMENTS ====================

class PaymentRequest(BaseModel):
    plan_id: str

class MockUpgradeRequest(BaseModel):
    plan_id: str

PLAN_TIERS = {
    "basic_plus": SubscriptionTier.BASIC_PLUS,
    "vip": SubscriptionTier.VIP,
    "super_vip": SubscriptionTier.SUPER_VIP,
}

@api_router.post("/payments/create-intent")
async def create_payment_intent(req: PaymentRequest, token: str):
    """Create a payment intent (Stripe integration placeholder)"""
    # In production, use Stripe API:
    # stripe.PaymentIntent.create(amount=..., currency='usd')
    return {
        "clientSecret": "placeholder_client_secret",
        "message": "Payment gateway integration pending"
    }

@api_router.post("/payments/mock-upgrade")
async def mock_upgrade(req: MockUpgradeRequest, token: str):
    """Mock upgrade for testing (remove in production)"""
    email = await get_current_user_email(token)
    
    tier = PLAN_TIERS.get(req.plan_id)
    if not tier:
        raise HTTPException(status_code=400, detail="Invalid plan")
    
    expiry = datetime.utcnow() + timedelta(days=30)
    
    await db.users.update_one(
        {"email": email},
        {"$set": {
            "subscription_tier": tier.value,
            "subscription_expiry": expiry,
            "is_trial": False
        }}
    )
    
    return {"message": "Upgrade successful", "tier": tier.value, "expiry": expiry.isoformat()}

@api_router.get("/payments/subscription-status")
async def get_subscription_status(token: str):
    """Get current subscription status"""
    email = await get_current_user_email(token)
    user = await db.users.find_one({"email": email})
    
    user = await check_subscription_status(user)
    
    return {
        "tier": user.get("subscription_tier", "Basic"),
        "isActive": user.get("subscription_expiry") is None or user.get("subscription_expiry") > datetime.utcnow(),
        "expiresAt": user.get("subscription_expiry").isoformat() if user.get("subscription_expiry") else None,
        "isTrial": user.get("is_trial", False)
    }

@api_router.post("/payments/cancel")
async def cancel_subscription(token: str):
    """Cancel subscription"""
    email = await get_current_user_email(token)
    
    await db.users.update_one(
        {"email": email},
        {"$set": {
            "subscription_tier": SubscriptionTier.BASIC.value,
            "subscription_expiry": None,
            "is_trial": False
        }}
    )
    
    return {"message": "Subscription cancelled", "success": True}

# ==================== NOTIFICATIONS ====================

class NotificationRegisterRequest(BaseModel):
    push_token: str
    platform: str

class SendNotificationRequest(BaseModel):
    target_user_id: str
    title: str
    body: str
    data: Optional[dict] = None
    type: str

@api_router.post("/notifications/register")
async def register_push_token(req: NotificationRegisterRequest, token: str):
    """Register push notification token"""
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    await db.users.update_one(
        {"id": current_user["id"]},
        {"$set": {
            "push_token": req.push_token,
            "push_platform": req.platform
        }}
    )
    
    return {"message": "Push token registered", "success": True}

@api_router.post("/notifications/send")
async def send_notification(req: SendNotificationRequest, token: str):
    """Send push notification to user"""
    import httpx
    
    target_user = await db.users.find_one({"id": req.target_user_id})
    if not target_user or not target_user.get("push_token"):
        return {"message": "User has no push token", "success": False}
    
    push_token = target_user["push_token"]
    
    # Send via Expo Push API
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://exp.host/--/api/v2/push/send",
                json={
                    "to": push_token,
                    "title": req.title,
                    "body": req.body,
                    "data": req.data or {},
                    "sound": "default",
                }
            )
            return {"message": "Notification sent", "success": True}
    except Exception as e:
        logger.error(f"Error sending notification: {str(e)}")
        return {"message": "Failed to send notification", "success": False}

# ==================== VOICE MATCH ====================

class VoiceMatchRequest(BaseModel):
    action: str  # 'join', 'leave', 'next'

@api_router.post("/voice/join-queue")
async def join_voice_queue(token: str):
    """Join voice matching queue"""
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    # Check subscription
    tier = current_user.get("subscription_tier", "Basic")
    if tier not in [SubscriptionTier.SUPER_VIP.value] and not current_user.get("is_trial"):
        raise HTTPException(status_code=403, detail="Voice matching requires Super VIP subscription")
    
    # Add to queue
    await db.voice_queue.update_one(
        {"user_id": current_user["id"]},
        {"$set": {
            "user_id": current_user["id"],
            "gender": current_user.get("gender"),
            "joined_at": datetime.utcnow(),
            "status": "waiting"
        }},
        upsert=True
    )
    
    # Try to find a match
    opposite_gender = "Female" if current_user.get("gender") == "Male" else "Male"
    match = await db.voice_queue.find_one({
        "gender": opposite_gender,
        "status": "waiting",
        "user_id": {"$ne": current_user["id"]}
    })
    
    if match:
        # Create voice room
        room_id = str(uuid.uuid4())
        await db.voice_queue.update_many(
            {"user_id": {"$in": [current_user["id"], match["user_id"]]}},
            {"$set": {"status": "matched", "room_id": room_id}}
        )
        return {
            "status": "matched",
            "room_id": room_id,
            "partner_id": match["user_id"]
        }
    
    return {"status": "waiting", "message": "Looking for a match..."}

@api_router.post("/voice/leave-queue")
async def leave_voice_queue(token: str):
    """Leave voice matching queue"""
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    await db.voice_queue.delete_one({"user_id": current_user["id"]})
    
    return {"message": "Left voice queue", "success": True}

@api_router.get("/voice/queue-status")
async def get_voice_queue_status(token: str):
    """Get voice queue status"""
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    queue_entry = await db.voice_queue.find_one({"user_id": current_user["id"]})
    
    if not queue_entry:
        return {"status": "not_in_queue"}
    
    return {
        "status": queue_entry.get("status"),
        "room_id": queue_entry.get("room_id"),
        "partner_id": queue_entry.get("partner_id")
    }

# ==================== VERIFICATION ====================

class VerificationSubmitRequest(BaseModel):
    selfie_base64: str
    id_card_base64: str

@api_router.post("/verification/submit")
async def submit_verification(req: VerificationSubmitRequest, token: str):
    """Submit identity verification request"""
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    # Store verification request
    await db.verifications.insert_one({
        "user_id": current_user["id"],
        "selfie": req.selfie_base64[:100] + "...",  # Don't store full image in this demo
        "id_card": req.id_card_base64[:100] + "...",
        "status": "pending",
        "submitted_at": datetime.utcnow()
    })
    
    # Update user status
    await db.users.update_one(
        {"id": current_user["id"]},
        {"$set": {"verification_status": "pending"}}
    )
    
    return {"message": "Verification submitted", "success": True}

@api_router.get("/verification/status")
async def get_verification_status(token: str):
    """Get verification status"""
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    return {"status": current_user.get("verification_status", "none")}

# ==================== MODERATION ====================

class ModerationReportRequest(BaseModel):
    user_id: str
    violations: List[str]
    severity: str
    auto_action: str

@api_router.post("/moderation/report")
async def report_moderation_violation(req: ModerationReportRequest, token: str):
    """Report content moderation violation"""
    email = await get_current_user_email(token)
    
    await db.moderation_logs.insert_one({
        "user_id": req.user_id,
        "violations": req.violations,
        "severity": req.severity,
        "auto_action": req.auto_action,
        "reported_at": datetime.utcnow()
    })
    
    # Apply auto action
    if req.auto_action == "ban":
        await db.users.update_one(
            {"id": req.user_id},
            {"$set": {
                "is_banned": True,
                "ban_reason": ", ".join(req.violations),
                "banned_at": datetime.utcnow()
            }}
        )
    elif req.auto_action in ["warn", "block_message"]:
        # Increment warning count
        await db.users.update_one(
            {"id": req.user_id},
            {"$inc": {"warning_count": 1}}
        )
    
    return {"message": "Moderation report recorded", "success": True}

@api_router.get("/moderation/status/{user_id}")
async def get_moderation_status(user_id: str, token: str):
    """Get user moderation status"""
    user = await db.users.find_one({"id": user_id})
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "warnings": user.get("warning_count", 0),
        "isBanned": user.get("is_banned", False),
        "banExpiry": user.get("ban_expiry").isoformat() if user.get("ban_expiry") else None
    }

# ==================== SUBSCRIPTION SYNC ====================

class SubscriptionSyncRequest(BaseModel):
    user_id: str
    tier: str
    is_active: bool
    expiration_date: Optional[str] = None
    is_trial: bool = False

@api_router.post("/subscription/sync")
async def sync_subscription(req: SubscriptionSyncRequest, token: str = None):
    """Sync subscription status from RevenueCat"""
    # Update user subscription in database
    update_data = {
        "subscription_tier": req.tier,
        "is_trial": req.is_trial,
    }
    
    if req.expiration_date:
        update_data["subscription_expiry"] = datetime.fromisoformat(req.expiration_date.replace('Z', '+00:00'))
    
    await db.users.update_one(
        {"id": req.user_id},
        {"$set": update_data}
    )
    
    return {"message": "Subscription synced", "success": True}

# ==================== ANALYTICS ====================

class AnalyticsEventsRequest(BaseModel):
    events: List[dict]

@api_router.post("/analytics/events")
async def record_analytics_events(req: AnalyticsEventsRequest, token: str = None):
    """Record analytics events"""
    # Store events in database
    if req.events:
        await db.analytics.insert_many([{
            **event,
            "recorded_at": datetime.utcnow()
        } for event in req.events])
    
    return {"message": f"Recorded {len(req.events)} events", "success": True}

@api_router.get("/analytics/summary")
async def get_analytics_summary(token: str):
    """Get analytics summary (admin only)"""
    # Check if admin
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    if not current_user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Get basic stats
    total_users = await db.users.count_documents({})
    total_messages = await db.messages.count_documents({})
    total_matches = await db.matches.count_documents({})
    
    return {
        "total_users": total_users,
        "total_messages": total_messages,
        "total_matches": total_matches
    }

app.include_router(api_router)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
