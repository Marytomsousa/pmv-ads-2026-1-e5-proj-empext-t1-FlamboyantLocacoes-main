import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
import uuid
from datetime import datetime

# Conexão async com o PostgreSQL
DATABASE_URL = "postgresql+asyncpg://postgres:postgres@postgres:5432/flamboyant"

engine = create_async_engine(DATABASE_URL, echo=False)
async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

async def insert_chacaras():
    async with async_session() as session:
        from app.models.chacara import Chacara
        
        chacaras = [
            Chacara(
                id=uuid.uuid4(),
                nome="Villa Paraíso",
                descricao="Chácara luxuosa com piscina e área verde de 5 hectares",
                capacidade=10,
                preco_diaria=250.00,
                ativo=True,
                image_url="https://via.placeholder.com/600x400?text=Villa+Paraiso",
                owner_id=None,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            ),
            Chacara(
                id=uuid.uuid4(),
                nome="Sítio da Paz",
                descricao="Refúgio tranquilo na natureza com churrasqueira e lagoa",
                capacidade=8,
                preco_diaria=180.00,
                ativo=True,
                image_url="https://via.placeholder.com/600x400?text=Sitio+da+Paz",
                owner_id=None,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            ),
            Chacara(
                id=uuid.uuid4(),
                nome="Fazenda Tropical",
                descricao="Propriedade com jardins tropicais, quadra de tênis e sauna",
                capacidade=12,
                preco_diaria=320.00,
                ativo=True,
                image_url="https://via.placeholder.com/600x400?text=Fazenda+Tropical",
                owner_id=None,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            ),
            Chacara(
                id=uuid.uuid4(),
                nome="Casa Rústica",
                descricao="Casa aconchegante com vista para as montanhas e piscina aquecida",
                capacidade=6,
                preco_diaria=150.00,
                ativo=True,
                image_url="https://via.placeholder.com/600x400?text=Casa+Rustica",
                owner_id=None,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            ),
            Chacara(
                id=uuid.uuid4(),
                nome="Resort Campestre",
                descricao="Grande resort com múltiplas piscinas, spa e restaurante",
                capacidade=20,
                preco_diaria=450.00,
                ativo=True,
                image_url="https://via.placeholder.com/600x400?text=Resort+Campestre",
                owner_id=None,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            ),
            Chacara(
                id=uuid.uuid4(),
                nome="Refúgio das Flores",
                descricao="Chácara intimista cercada por horto de flores e plantas raras",
                capacidade=4,
                preco_diaria=120.00,
                ativo=True,
                image_url="https://via.placeholder.com/600x400?text=Refugio+das+Flores",
                owner_id=None,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            ),
        ]
        
        for chacara in chacaras:
            session.add(chacara)
        
        await session.commit()
        print(f"✅ {len(chacaras)} chácaras inseridas com sucesso!")

if __name__ == "__main__":
    asyncio.run(insert_chacaras())
