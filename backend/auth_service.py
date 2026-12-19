
import os
import re
import sqlite3
from pathlib import Path
from datetime import datetime, timedelta, timezone

import jwt
from dotenv import load_dotenv
from pwdlib import PasswordHash
from fastapi import HTTPException


# Project paths
BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BACKEND_DIR.parent

load_dotenv(PROJECT_DIR / ".env")

DATABASE_PATH = BACKEND_DIR / "users.db"

SECRET_KEY = os.getenv("JWT_SECRET_KEY")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

password_hash = PasswordHash.recommended()


if not SECRET_KEY:
    raise RuntimeError("JWT_SECRET_KEY is missing from the project .env file")


# Database connection
def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


# Create users table
def init_auth_database():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                hashed_password TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)


# Validate registration details
def validate_registration(full_name, email, password):
    if not full_name.strip():
        raise HTTPException(
            status_code=400,
            detail="Full name is required"
        )

    if not re.fullmatch(
        r"[^@\s]+@[^@\s]+\.[^@\s]+",
        email.strip()
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid email address"
        )

    if len(password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters"
        )


# Register a new user
def register_user(full_name, email, password):
    validate_registration(full_name, email, password)

    hashed_password = password_hash.hash(password)

    try:
        with get_connection() as connection:
            cursor = connection.execute(
                """
                INSERT INTO users (
                    full_name,
                    email,
                    hashed_password,
                    created_at
                )
                VALUES (?, ?, ?, ?)
                """,
                (
                    full_name.strip(),
                    email.strip().lower(),
                    hashed_password,
                    datetime.now(timezone.utc).isoformat()
                )
            )

            user_id = cursor.lastrowid

        return {
            "status": "success",
            "message": "Account created successfully",
            "user_id": user_id
        }

    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists"
        )


# Generate JWT access token
def create_access_token(user_id, email):
    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(user_id),
        "email": email,
        "exp": expires_at
    }

    return jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


# Authenticate user
def authenticate_user(email, password):
    with get_connection() as connection:
        user = connection.execute(
            """
            SELECT id, full_name, email, hashed_password
            FROM users
            WHERE email = ?
            """,
            (email.strip().lower(),)
        ).fetchone()

    if not user or not password_hash.verify(
        password,
        user["hashed_password"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = create_access_token(
        user["id"],
        user["email"]
    )

    return {
        "status": "success",
        "message": "Login successful",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "full_name": user["full_name"],
            "email": user["email"]
        }
    }


# Initialize database
init_auth_database()


# Verify JWT access token and identify user
def get_current_user(token):
    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if not user_id:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token"
            )

    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=401,
            detail="Access token has expired"
        )

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid authentication token"
        )

    with get_connection() as connection:
        user = connection.execute(
            """
            SELECT id, full_name, email
            FROM users
            WHERE id = ?
            """,
            (user_id,)
        ).fetchone()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User not found"
        )

    return dict(user)
