import sys
import os

# Adjust path to import app modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database.connection import SessionLocal
from app.database import models
from app.utils.security import hash_password

def reset_pwd(email: str, new_pwd: str):
    db = SessionLocal()
    try:
        user = db.query(models.User).filter(models.User.email == email).first()
        if not user:
            print(f"ERROR: User with email '{email}' not found in database.")
            return False
        
        user.password_hash = hash_password(new_pwd)
        db.commit()
        print(f"SUCCESS: Password for user '{email}' has been successfully updated.")
        return True
    except Exception as e:
        print(f"ERROR: Database update failed: {e}")
        return False
    finally:
        db.close()

if __name__ == "__main__":
    reset_pwd("kirtankachhiya06@gmail.com", "kirtan0610@")
