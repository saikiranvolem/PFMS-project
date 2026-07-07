from sqlalchemy import Column, Integer, String, Float, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    password = Column(String)
    
    accounts = relationship("Account", back_populates="owner")
    bills = relationship("Bill", back_populates="owner")
    goals = relationship("Goal", back_populates="owner")
    transactions = relationship("Transaction", back_populates="owner")

class Account(Base):
    __tablename__ = "accounts"
    id = Column(Integer, primary_key=True, index=True)
    accountName = Column(String)
    accountNumber = Column(String)
    cardType = Column(String)
    CVV = Column(Integer)
    balance = Column(Float, default=0.0)
    
    user_id = Column(Integer, ForeignKey("users.id"))
    owner = relationship("User", back_populates="accounts")

class Bill(Base):
    __tablename__ = "bills"
    id = Column(Integer, primary_key=True, index=True)
    billname = Column(String)
    itemdesc = Column(String)
    amount = Column(Float)
    duedate = Column(String)
    
    user_id = Column(Integer, ForeignKey("users.id"))
    owner = relationship("User", back_populates="bills")

class Goal(Base):
    __tablename__ = "goals"
    id = Column(Integer, primary_key=True, index=True)
    goalName = Column(String)
    amount = Column(Float)
    
    user_id = Column(Integer, ForeignKey("users.id"))
    owner = relationship("User", back_populates="goals")

class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(Integer, primary_key=True, index=True)
    transactionType = Column(String)
    date = Column(String)
    amount = Column(Float)
    accountName = Column(String)  # This is what your server was missing!
    goal_name = Column(String)
    
    user_id = Column(Integer, ForeignKey("users.id"))
    owner = relationship("User", back_populates="transactions")