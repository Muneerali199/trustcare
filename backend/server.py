from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
import jwt
from passlib.context import CryptContext
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 30  # 30 days

# Password context for OTP hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Security
security = HTTPBearer()

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    phone: str
    name: Optional[str] = None
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class OTPRequest(BaseModel):
    phone: str

class OTPVerify(BaseModel):
    phone: str
    otp: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: User

class Caregiver(BaseModel):
    id: str
    name: str
    photo: str
    experience: int
    rating: float
    ratingCount: int
    services: List[str]
    pricePerHour: int
    verified: bool
    badges: List[str]
    bio: str
    skills: List[str]

class BookingCreate(BaseModel):
    caregiverId: str
    service: str
    city: str
    area: str
    date: str
    startTime: str
    endTime: str
    hours: int
    totalPrice: int

class Booking(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    userId: str
    caregiverId: str
    service: str
    city: str
    area: str
    date: str
    startTime: str
    endTime: str
    hours: int
    totalPrice: int
    status: str = "confirmed"
    paymentStatus: str = "completed"
    rating: Optional[dict] = None
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

class RatingCreate(BaseModel):
    bookingId: str
    stars: int
    review: str

# ============ HELPER FUNCTIONS ============

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        phone: str = payload.get("sub")
        if phone is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        
        user = await db.users.find_one({"phone": phone})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        
        return User(**user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Could not validate credentials")

# ============ SEED DATA ============

async def seed_caregivers():
    """Seed database with demo caregivers"""
    count = await db.caregivers.count_documents({})
    if count > 0:
        return
    
    caregivers = [
        {
            "id": str(uuid.uuid4()),
            "name": "Priya Sharma",
            "photo": "https://i.pravatar.cc/300?img=1",
            "experience": 5,
            "rating": 4.8,
            "ratingCount": 124,
            "services": ["childcare"],
            "pricePerHour": 200,
            "verified": True,
            "badges": ["Background Verified", "First Aid Certified", "Top Rated"],
            "bio": "Experienced childcare provider with 5+ years. Specialized in newborn and toddler care.",
            "skills": ["Newborn Care", "Toddler Activities", "First Aid", "Meal Prep"]
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Anjali Verma",
            "photo": "https://i.pravatar.cc/300?img=5",
            "experience": 8,
            "rating": 4.9,
            "ratingCount": 287,
            "services": ["eldercare"],
            "pricePerHour": 250,
            "verified": True,
            "badges": ["Background Verified", "Medical Training", "Top Rated"],
            "bio": "Compassionate eldercare specialist with nursing background. Patient and caring.",
            "skills": ["Medication Management", "Mobility Assistance", "Companionship", "Physiotherapy"]
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Meera Patel",
            "photo": "https://i.pravatar.cc/300?img=9",
            "experience": 3,
            "rating": 4.7,
            "ratingCount": 89,
            "services": ["childcare", "eldercare"],
            "pricePerHour": 180,
            "verified": True,
            "badges": ["Background Verified", "Flexible Hours"],
            "bio": "Versatile caregiver providing both childcare and eldercare services.",
            "skills": ["Child Activities", "Elder Companionship", "Cooking", "Light Housekeeping"]
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Lakshmi Reddy",
            "photo": "https://i.pravatar.cc/300?img=10",
            "experience": 6,
            "rating": 4.6,
            "ratingCount": 156,
            "services": ["childcare"],
            "pricePerHour": 220,
            "verified": True,
            "badges": ["Background Verified", "Educational Background"],
            "bio": "Former teacher turned childcare provider. Focus on educational activities.",
            "skills": ["Educational Activities", "Homework Help", "Creative Play", "Nutrition"]
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Sunita Desai",
            "photo": "https://i.pravatar.cc/300?img=16",
            "experience": 10,
            "rating": 4.9,
            "ratingCount": 342,
            "services": ["eldercare"],
            "pricePerHour": 300,
            "verified": True,
            "badges": ["Background Verified", "Medical Training", "Top Rated", "Premium"],
            "bio": "Senior eldercare specialist with 10 years experience. Former nurse.",
            "skills": ["Advanced Medical Care", "Dementia Care", "Physical Therapy", "Emergency Response"]
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Kavita Singh",
            "photo": "https://i.pravatar.cc/300?img=20",
            "experience": 4,
            "rating": 4.5,
            "ratingCount": 78,
            "services": ["childcare"],
            "pricePerHour": 190,
            "verified": True,
            "badges": ["Background Verified", "Pet Friendly"],
            "bio": "Fun and energetic childcare provider. Great with active kids.",
            "skills": ["Outdoor Activities", "Sports", "Arts & Crafts", "Pet Care"]
        }
    ]
    
    await db.caregivers.insert_many(caregivers)
    logger.info(f"Seeded {len(caregivers)} caregivers")

# ============ ROUTES ============

@api_router.post("/auth/send-otp")
async def send_otp(request: OTPRequest):
    """Send OTP to phone number (mock implementation)"""
    # In production, integrate with SMS service like Twilio
    # For now, we'll use a fixed OTP: 1234
    otp = "1234"
    
    # Store OTP in database with expiry (5 minutes)
    otp_doc = {
        "phone": request.phone,
        "otp": pwd_context.hash(otp),
        "createdAt": datetime.utcnow(),
        "expiresAt": datetime.utcnow() + timedelta(minutes=5)
    }
    
    await db.otps.delete_many({"phone": request.phone})
    await db.otps.insert_one(otp_doc)
    
    logger.info(f"OTP sent to {request.phone}: {otp}")
    
    return {
        "success": True,
        "message": "OTP sent successfully",
        "otp": otp  # Only for demo purposes - remove in production
    }

@api_router.post("/auth/verify-otp", response_model=TokenResponse)
async def verify_otp(request: OTPVerify):
    """Verify OTP and return JWT token"""
    # Find OTP
    otp_doc = await db.otps.find_one({"phone": request.phone})
    
    if not otp_doc:
        raise HTTPException(status_code=400, detail="OTP not found or expired")
    
    # Check expiry
    if datetime.utcnow() > otp_doc["expiresAt"]:
        await db.otps.delete_one({"_id": otp_doc["_id"]})
        raise HTTPException(status_code=400, detail="OTP has expired")
    
    # Verify OTP
    if not pwd_context.verify(request.otp, otp_doc["otp"]):
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    # Delete used OTP
    await db.otps.delete_one({"_id": otp_doc["_id"]})
    
    # Find or create user
    user = await db.users.find_one({"phone": request.phone})
    
    if not user:
        user_obj = User(phone=request.phone, name=f"User {request.phone[-4:]}")
        await db.users.insert_one(user_obj.model_dump())
        user = user_obj.model_dump()
    
    # Create JWT token
    access_token = create_access_token(data={"sub": request.phone})
    
    return TokenResponse(
        access_token=access_token,
        user=User(**user)
    )

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    """Get current user info"""
    return current_user

@api_router.get("/caregivers", response_model=List[Caregiver])
async def get_caregivers(service: Optional[str] = None):
    """Get list of caregivers filtered by service"""
    query = {}
    if service:
        query["services"] = service
    
    caregivers = await db.caregivers.find(query).to_list(100)
    return [Caregiver(**c) for c in caregivers]

@api_router.get("/caregivers/{caregiver_id}", response_model=Caregiver)
async def get_caregiver(caregiver_id: str):
    """Get caregiver details"""
    caregiver = await db.caregivers.find_one({"id": caregiver_id})
    if not caregiver:
        raise HTTPException(status_code=404, detail="Caregiver not found")
    return Caregiver(**caregiver)

@api_router.post("/bookings", response_model=Booking)
async def create_booking(
    booking: BookingCreate,
    current_user: User = Depends(get_current_user)
):
    """Create a new booking"""
    # Verify caregiver exists
    caregiver = await db.caregivers.find_one({"id": booking.caregiverId})
    if not caregiver:
        raise HTTPException(status_code=404, detail="Caregiver not found")
    
    booking_obj = Booking(
        **booking.model_dump(),
        userId=current_user.id
    )
    
    await db.bookings.insert_one(booking_obj.model_dump())
    
    logger.info(f"Booking created: {booking_obj.id}")
    
    return booking_obj

@api_router.get("/bookings", response_model=List[Booking])
async def get_bookings(current_user: User = Depends(get_current_user)):
    """Get user's bookings"""
    bookings = await db.bookings.find({"userId": current_user.id}).sort("createdAt", -1).to_list(100)
    return [Booking(**b) for b in bookings]

@api_router.get("/bookings/{booking_id}", response_model=Booking)
async def get_booking(booking_id: str, current_user: User = Depends(get_current_user)):
    """Get booking details"""
    booking = await db.bookings.find_one({"id": booking_id, "userId": current_user.id})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    return Booking(**booking)

@api_router.patch("/bookings/{booking_id}/status")
async def update_booking_status(
    booking_id: str,
    status: str,
    current_user: User = Depends(get_current_user)
):
    """Update booking status"""
    valid_statuses = ["confirmed", "in-progress", "completed", "cancelled"]
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    
    result = await db.bookings.update_one(
        {"id": booking_id, "userId": current_user.id},
        {"$set": {"status": status, "updatedAt": datetime.utcnow()}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    return {"success": True, "message": "Status updated"}

@api_router.post("/bookings/{booking_id}/rating")
async def add_rating(
    booking_id: str,
    rating_data: RatingCreate,
    current_user: User = Depends(get_current_user)
):
    """Add rating to a completed booking"""
    booking = await db.bookings.find_one({"id": booking_id, "userId": current_user.id})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    if booking.get("status") != "completed":
        raise HTTPException(status_code=400, detail="Can only rate completed bookings")
    
    rating = {
        "stars": rating_data.stars,
        "review": rating_data.review,
        "createdAt": datetime.utcnow()
    }
    
    result = await db.bookings.update_one(
        {"id": booking_id},
        {"$set": {"rating": rating, "updatedAt": datetime.utcnow()}}
    )
    
    return {"success": True, "message": "Rating added"}

@api_router.get("/locations/cities")
async def get_cities():
    """Get list of cities"""
    cities = [
        "Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai",
        "Kolkata", "Pune", "Ahmedabad", "Jaipur", "Lucknow"
    ]
    return cities

@api_router.get("/locations/areas")
async def get_areas(city: str):
    """Get areas for a city"""
    areas_map = {
        "Mumbai": ["Bandra", "Andheri", "Powai", "Juhu", "Dadar", "Worli"],
        "Delhi": ["Connaught Place", "Saket", "Dwarka", "Rohini", "Vasant Kunj"],
        "Bangalore": ["Koramangala", "Indiranagar", "Whitefield", "HSR Layout", "Marathahalli"],
        "Hyderabad": ["Banjara Hills", "Jubilee Hills", "Gachibowli", "Hitech City", "Madhapur"],
        "Chennai": ["T Nagar", "Anna Nagar", "Adyar", "Velachery", "Mylapore"]
    }
    
    return areas_map.get(city, ["Central", "North", "South", "East", "West"])

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    """Seed data on startup"""
    await seed_caregivers()
    logger.info("Application started successfully")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
