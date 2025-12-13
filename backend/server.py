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

# --- Enums ---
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
    
    # Extended Profile
    bio: Optional[str] = None
    photos: List[str] = [] # Base64 strings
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
    avatar: Optional[str] = None # Keeping for backward compat, but photos[0] should be main

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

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
    
    # Set default preferences if not provided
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
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
             raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
        
    user = await db.users.find_one({"email": email})
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@api_router.put("/users/me", response_model=UserResponse)
async def update_user_me(user_update: UserUpdate, token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
             raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
        
    # Filter out None values to only update what's sent
    update_data = {k: v for k, v in user_update.dict().items() if v is not None}
    
    if not update_data:
        # Nothing to update, return current user
        user = await db.users.find_one({"email": email})
        return user

    await db.users.update_one({"email": email}, {"$set": update_data})
    
    user = await db.users.find_one({"email": email})
    return user

app.include_router(api_router)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
