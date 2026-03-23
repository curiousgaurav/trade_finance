import bcrypt
import hashlib

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password[:72].encode('utf-8'), salt)
    return hashed.decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(password[:72].encode('utf-8'), hashed.encode('utf-8'))
    except Exception:
        return False

def hash_file(file_content: bytes) -> str:
    return hashlib.sha256(file_content).hexdigest()