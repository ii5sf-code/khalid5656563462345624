from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
from enum import Enum
from passlib.context import CryptContext
from jose import JWTError, jwt
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# --- Configuration ---
MONGO_URL = os.environ['MONGO_URL']
DB_NAME = os.environ['DB_NAME']
SECRET_KEY = os.getenv("SECRET_KEY", "supersecretkey")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30000

# --- Database Setup ---
client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# --- Security Setup ---
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# --- App Setup ---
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

# --- Enums (Same as before) ---
class Religion(str, Enum):
    ISLAM = "Islam"
    CHRISTIANITY = "Christianity"
    JUDAISM = "Judaism"
    OTHER = "Other"
    PREFER_NOT_TO_SAY = "Prefer not to say"

class Sect(str, Enum):
    SUNNI = "Sunni"
    SHIA = "Shia"
    IBADI = "Ibadi"
    CATHOLIC = "Catholic"
    ORTHODOX = "Orthodox"
    PROTESTANT = "Protestant"
    ORTHODOX_JUDAISM = "Orthodox (Judaism)"
    CONSERVATIVE = "Conservative"
    REFORM = "Reform"
    OTHER = "Other"
    PREFER_NOT_TO_SAY = "Prefer not to say"
    NONE = "None"

class Gender(str, Enum):
    MALE = "Male"
    FEMALE = "Female"

class MaritalStatus(str, Enum):
    SINGLE = "Single"
    DIVORCED = "Divorced"
    WIDOWED = "Widowed"
    ANNULLED = "Annulled"
    OTHER = "Other"

class PractisingLevel(str, Enum):
    VERY_PRACTISING = "Very practising"
    PRACTISING = "Practising"
    MODERATELY_PRACTISING = "Moderately practising"
    NOT_PRACTISING = "Not practising"
    PREFER_NOT_TO_SAY = "Prefer not to say"

class SmokingStatus(str, Enum):
    YES = "Yes"
    NO = "No"
    SOCIALLY = "Socially"

class DrinkingStatus(str, Enum):
    YES = "Yes"
    NO = "No"
    SOCIALLY = "Socially"

class SwipeAction(str, Enum):
    LIKE = "like"
    PASS = "pass"

# --- Models ---

class Preferences(BaseModel):
    age_min: int = 18
    age_max: int = 100
    preferred_religions: List[Religion] = []

class UserBase(BaseModel):
    email: EmailStr
    name: str
    age: int
    gender: Gender
    country: str
    city: str
    religion: Religion
    sect: Sect
    marital_status: MaritalStatus
    looking_for: str = "Marriage"
    
    bio: Optional[str] = None
    photos: List[str] = [] 
    practising_level: Optional[PractisingLevel] = None
    smoking: Optional[SmokingStatus] = None
    drinking: Optional[DrinkingStatus] = None
    
    preferences: Optional[Preferences] = None

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    marital_status: Optional[MaritalStatus] = None
    looking_for: Optional[str] = None
    bio: Optional[str] = None
    photos: Optional[List[str]] = None
    practising_level: Optional[PractisingLevel] = None
    smoking: Optional[SmokingStatus] = None
    drinking: Optional[DrinkingStatus] = None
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

class SwipeResponse(BaseModel):
    match: bool
    target_user: Optional[UserResponse] = None

# --- Helpers ---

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

# --- Routes ---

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
    
    if not user_dict.get("preferences"):
        user_dict["preferences"] = {
            "age_min": 18,
            "age_max": 100,
            "preferred_religions": []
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

# --- DISCOVERY & SWIPING ENDPOINTS ---

@api_router.post("/seed")
async def seed_users():
    # Simple seed to ensure we have data
    if await db.users.count_documents({}) > 5:
        return {"message": "Already seeded"}
        
    names = ["Ahmed", "Sarah", "Mohammed", "Fatima", "Ali", "Zainab", "Omar", "Aisha", "Yusuf", "Mariam"]
    
    for i, name in enumerate(names):
        gender = Gender.MALE if i % 2 == 0 else Gender.FEMALE
        email = f"{name.lower()}{i}@example.com"
        
        user_dict = {
            "id": str(uuid.uuid4()),
            "email": email,
            "hashed_password": get_password_hash("password123"),
            "name": name,
            "age": 22 + i,
            "gender": gender,
            "country": "UK",
            "city": "London",
            "religion": Religion.ISLAM,
            "sect": Sect.SUNNI,
            "marital_status": MaritalStatus.SINGLE,
            "looking_for": "Marriage",
            "bio": "Searching for a righteous partner. I enjoy reading and travelling.",
            "practising_level": PractisingLevel.PRACTISING,
            "smoking": SmokingStatus.NO,
            "drinking": DrinkingStatus.NO,
            "preferences": {"age_min": 18, "age_max": 50, "preferred_religions": []},
            "photos": [],
            "created_at": datetime.utcnow()
        }
        await db.users.insert_one(user_dict)
        
    return {"message": "Seeded 10 users"}

@api_router.get("/discover/recommendations", response_model=List[UserResponse])
async def get_recommendations(token: str):
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    if not current_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Get IDs of users already swiped on
    swipes = await db.swipes.find({"user_id": current_user["id"]}).to_list(None)
    swiped_ids = [s["target_id"] for s in swipes]
    swiped_ids.append(current_user["id"]) # Exclude self
    
    # Simple filter: Gender should be opposite (for MVP)
    target_gender = Gender.FEMALE if current_user["gender"] == Gender.MALE else Gender.MALE
    
    # Query DB
    recommendations = await db.users.find({
        "id": {"$nin": swiped_ids},
        "gender": target_gender
    }).limit(20).to_list(20)
    
    return recommendations

@api_router.post("/discover/swipe", response_model=SwipeResponse)
async def swipe_user(swipe_req: SwipeRequest, token: str):
    email = await get_current_user_email(token)
    current_user = await db.users.find_one({"email": email})
    
    # Record swipe
    swipe_doc = {
        "user_id": current_user["id"],
        "target_id": swipe_req.target_user_id,
        "action": swipe_req.action,
        "timestamp": datetime.utcnow()
    }
    await db.swipes.insert_one(swipe_doc)
    
    is_match = False
    target_user_obj = None
    
    # Check for match if action is LIKE
    if swipe_req.action == SwipeAction.LIKE:
        reverse_swipe = await db.swipes.find_one({
            "user_id": swipe_req.target_user_id,
            "target_id": current_user["id"],
            "action": SwipeAction.LIKE
        })
        
        if reverse_swipe:
            is_match = True
            # Create Match Record
            match_doc = {
                "users": [current_user["id"], swipe_req.target_user_id],
                "created_at": datetime.utcnow(),
                "last_message": None
            }
            await db.matches.insert_one(match_doc)
            
            # Fetch target user for popup
            target_user = await db.users.find_one({"id": swipe_req.target_user_id})
            target_user_obj = UserResponse(**target_user)

    return {"match": is_match, "target_user": target_user_obj}

app.include_router(api_router)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
