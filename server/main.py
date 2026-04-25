from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import Optional, List
import motor.motor_asyncio
from dotenv import load_dotenv
import os
import bcrypt
import jwt
from datetime import datetime, timedelta

load_dotenv()

# ─── DB CONNECTION ────────────────────────────────────────────────────────────
MONGO_URL  = os.getenv("MONGO_URL")
DB_NAME    = os.getenv("DB_NAME", "sleep_tracker")
JWT_SECRET = os.getenv("JWT_SECRET", "super_secret_key_change_in_production")
JWT_EXPIRE_DAYS = 7

client     = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URL)
db         = client[DB_NAME]
collection = db["sleep_records"]
users_col  = db["users"]

# ─── SECURITY ─────────────────────────────────────────────────────────────────
bearer_scheme = HTTPBearer()

# ─── MODELS ───────────────────────────────────────────────────────────────────
class SleepRecord(BaseModel):
    id: int
    date: str
    timeSleep: str
    timeWake: str
    duration: str
    mood: str
    notes: Optional[str] = None

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: str
    name: str
    email: str

# ─── APP ─────────────────────────────────────────────────────────────────────
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── JWT HELPERS ──────────────────────────────────────────────────────────────
def create_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.utcnow() + timedelta(days=JWT_EXPIRE_DAYS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

def decode_token(token: str) -> str:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return payload["sub"]
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Токен прострочений")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Невалідний токен")

# ─── DEPENDENCY: отримати поточного юзера з токена ───────────────────────────
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)) -> str:
    return decode_token(credentials.credentials)

# ─── AUTH: REGISTER ──────────────────────────────────────────────────────────
@app.post("/api/auth/register")
async def register(data: RegisterRequest):
    existing = await users_col.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email вже зареєстровано")

    hashed = bcrypt.hashpw(data.password.encode(), bcrypt.gensalt()).decode()

    result = await users_col.insert_one({
        "name":     data.name,
        "email":    data.email,
        "password": hashed,
    })

    token = create_token(str(result.inserted_id))
    return {"token": token, "name": data.name, "email": data.email}

# ─── AUTH: LOGIN ─────────────────────────────────────────────────────────────
@app.post("/api/auth/login")
async def login(data: LoginRequest):
    user = await users_col.find_one({"email": data.email})
    if not user:
        raise HTTPException(status_code=401, detail="Невірний email або пароль")

    if not bcrypt.checkpw(data.password.encode(), user["password"].encode()):
        raise HTTPException(status_code=401, detail="Невірний email або пароль")

    token = create_token(str(user["_id"]))
    return {"token": token, "name": user["name"], "email": user["email"]}

# ─── AUTH: ME ────────────────────────────────────────────────────────────────
@app.get("/api/auth/me")
async def get_me(user_id: str = Depends(get_current_user)):
    from bson import ObjectId
    user = await users_col.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="Юзера не знайдено")
    return {"id": str(user["_id"]), "name": user["name"], "email": user["email"]}

# ─── SLEEP: CREATE ───────────────────────────────────────────────────────────
@app.post("/api/sleep", response_model=SleepRecord)
async def create_record(record: SleepRecord, user_id: str = Depends(get_current_user)):
    existing = await collection.find_one({"id": record.id, "user_id": user_id})
    if existing:
        raise HTTPException(status_code=400, detail="Запис з таким id вже існує")

    data = record.model_dump()
    data["user_id"] = user_id  # прив'язуємо до юзера
    await collection.insert_one(data)
    return record

# ─── SLEEP: READ ─────────────────────────────────────────────────────────────
@app.get("/api/sleep", response_model=List[SleepRecord])
async def get_records(date: Optional[str] = None, user_id: str = Depends(get_current_user)):
    query = {"user_id": user_id}
    if date:
        query["date"] = date
    records = await collection.find(query, {"_id": 0, "user_id": 0}).to_list(length=1000)
    return records

# ─── SLEEP: UPDATE ───────────────────────────────────────────────────────────
@app.put("/api/sleep/{record_id}", response_model=SleepRecord)
async def update_record(record_id: int, record: SleepRecord, user_id: str = Depends(get_current_user)):
    data = record.model_dump()
    data["user_id"] = user_id
    result = await collection.replace_one({"id": record_id, "user_id": user_id}, data)
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Запис не знайдено")
    return record

# ─── SLEEP: DELETE ───────────────────────────────────────────────────────────
@app.delete("/api/sleep/{record_id}")
async def delete_record(record_id: int, user_id: str = Depends(get_current_user)):
    result = await collection.delete_one({"id": record_id, "user_id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Запис не знайдено")
    return {"status": "deleted", "id": record_id}