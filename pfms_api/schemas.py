from pydantic import BaseModel
from typing import List, Optional

class UserCreate(BaseModel):
    username: str
    password: str

class AccountCreate(BaseModel):
    cardName: str  
    cardNumber: str
    cardType: str  # <-- Added this so it receives the Card Type
    expiryDate: str
    cvv: int
    amount: float
    user_id: int

class TransactionCreate(BaseModel):
    accountName: str 
    goal: str
    paymentType: str
    dateOfPayment: str
    amount: float
    user_id: int

class BillCreate(BaseModel):
    billName: str 
    itemDescription: str
    dueDate: str
    amount: float
    user_id: int

class GoalCreate(BaseModel):
    goalName: str 
    targetAmount: float
    user_id: int