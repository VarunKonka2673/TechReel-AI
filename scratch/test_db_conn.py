import asyncio
import uuid
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy import text
from app.config import get_settings
from app.models import User

async def main():
    settings = get_settings()
    engine = create_async_engine(settings.database_url, echo=True)
    AsyncSessionLocal = sessionmaker(
        bind=engine,
        class_=AsyncSession,
        expire_on_commit=False,
    )
    
    print("Connecting to database...")
    async with AsyncSessionLocal() as session:
        # Check connection
        res = await session.execute(text("SELECT 1"))
        print(f"Select 1 result: {res.scalar()}")
        
        # Test insert User
        user = User(
            id=uuid.uuid4(),
            email="postgres_test@techreel.test",
            display_name="PG Connection Test",
            role="student",
        )
        session.add(user)
        await session.commit()
        print(f"User created: {user.email}, id: {user.id}, version: {user.version}")
        
        # Test update User (Optimistic locking)
        user.display_name = "PG Connection Test Updated"
        await session.commit()
        print(f"User updated: {user.display_name}, version: {user.version}")
        
        # Cleanup
        await session.delete(user)
        await session.commit()
        print("User cleaned up successfully.")
        
    await engine.dispose()
    print("Database connection test passed successfully!")

if __name__ == "__main__":
    asyncio.run(main())
