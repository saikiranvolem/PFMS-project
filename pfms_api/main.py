from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import models, schemas
from database import SessionLocal, engine

# Create the database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# CORS Fix to allow React to communicate with FastAPI
app.add_middleware(
    CORSMiddleware, 
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"], 
    allow_credentials=True, 
    allow_methods=["*"], 
    allow_headers=["*"],
)

# Dependency to get the database session
def get_db():
    db = SessionLocal()
    try: 
        yield db
    finally: 
        db.close()

# --------------------------------------------------------
# AUTHENTICATION ROUTES
# --------------------------------------------------------
@app.post("/register")
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = models.User(username=user.username, password=user.password)
    db.add(db_user)
    db.commit()
    return {"message": "User registered successfully"}

@app.post("/login")
def login(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username, models.User.password == user.password).first()
    if not db_user: 
        raise HTTPException(status_code=401, detail="Invalid Credentials")
    return {"message": "Login successful", "user_id": db_user.id, "username": db_user.username}

# --------------------------------------------------------
# ACCOUNT ROUTES (Full CRUD: Create, Read, Update, Delete)
# --------------------------------------------------------
@app.post("/accounts")
def add_account(acc: schemas.AccountCreate, db: Session = Depends(get_db)):
    db_acc = models.Account(
        accountName=acc.cardName, 
        accountNumber=acc.cardNumber, 
        cardType=acc.cardType,
        CVV=acc.cvv,
        balance=acc.amount, 
        user_id=acc.user_id
    )
    db.add(db_acc)
    db.commit()
    db.refresh(db_acc)
    return db_acc

@app.get("/accounts/{user_id}")
def get_accounts(user_id: int, db: Session = Depends(get_db)):
    return db.query(models.Account).filter(models.Account.user_id == user_id).all()

@app.delete("/accounts/{account_id}")
def delete_account(account_id: int, db: Session = Depends(get_db)):
    account = db.query(models.Account).filter(models.Account.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    db.delete(account)
    db.commit()
    return {"message": "Account deleted successfully"}

@app.put("/accounts/{account_id}")
def update_account(account_id: int, acc: schemas.AccountCreate, db: Session = Depends(get_db)):
    db_acc = db.query(models.Account).filter(models.Account.id == account_id).first()
    if not db_acc:
        raise HTTPException(status_code=404, detail="Account not found")
    
    db_acc.accountName = acc.cardName
    db_acc.accountNumber = acc.cardNumber
    db_acc.cardType = acc.cardType
    db_acc.CVV = acc.cvv
    db_acc.balance = acc.amount
    
    db.commit()
    db.refresh(db_acc)
    return db_acc

# --------------------------------------------------------
# TRANSACTION ROUTES
# --------------------------------------------------------
@app.post("/transactions")
def add_transaction(txn: schemas.TransactionCreate, db: Session = Depends(get_db)):
    db_txn = models.Transaction(transactionType=txn.paymentType, date=txn.dateOfPayment, amount=txn.amount, accountName=txn.accountName, goal_name=txn.goal, user_id=txn.user_id)
    db.add(db_txn)
    
    # Automatically update the user's account balance
    account = db.query(models.Account).filter(models.Account.accountName == txn.accountName, models.Account.user_id == txn.user_id).first()
    if account:
        if txn.paymentType == "Credit": account.balance += txn.amount
        elif txn.paymentType == "Debit": account.balance -= txn.amount
            
    db.commit()
    db.refresh(db_txn)
    return db_txn

@app.get("/transactions/{user_id}")
def get_transactions(user_id: int, db: Session = Depends(get_db)):
    return db.query(models.Transaction).filter(models.Transaction.user_id == user_id).all()

@app.delete("/transactions/{transaction_id}")
def delete_transaction(transaction_id: int, db: Session = Depends(get_db)):
    txn = db.query(models.Transaction).filter(models.Transaction.id == transaction_id).first()
    if not txn: raise HTTPException(status_code=404, detail="Not found")
    db.delete(txn)
    db.commit()
    return {"message": "Deleted"}

@app.put("/transactions/{transaction_id}")
def update_transaction(transaction_id: int, txn: schemas.TransactionCreate, db: Session = Depends(get_db)):
    db_txn = db.query(models.Transaction).filter(models.Transaction.id == transaction_id).first()
    if not db_txn: raise HTTPException(status_code=404, detail="Not found")
    db_txn.transactionType = txn.paymentType
    db_txn.date = txn.dateOfPayment
    db_txn.amount = txn.amount
    db_txn.accountName = txn.accountName
    db_txn.goal_name = txn.goal
    db.commit()
    return db_txn

# --------------------------------------------------------
# BILLS ROUTES
# --------------------------------------------------------
@app.post("/bills")
def add_bill(bill: schemas.BillCreate, db: Session = Depends(get_db)):
    db_bill = models.Bill(billname=bill.billName, itemdesc=bill.itemDescription, amount=bill.amount, duedate=bill.dueDate, user_id=bill.user_id)
    db.add(db_bill)
    db.commit()
    db.refresh(db_bill)
    return db_bill

@app.get("/bills/{user_id}")
def get_bills(user_id: int, db: Session = Depends(get_db)):
    return db.query(models.Bill).filter(models.Bill.user_id == user_id).all()

@app.delete("/bills/{bill_id}")
def delete_bill(bill_id: int, db: Session = Depends(get_db)):
    bill = db.query(models.Bill).filter(models.Bill.id == bill_id).first()
    if not bill: raise HTTPException(status_code=404, detail="Not found")
    db.delete(bill)
    db.commit()
    return {"message": "Deleted"}

@app.put("/bills/{bill_id}")
def update_bill(bill_id: int, bill: schemas.BillCreate, db: Session = Depends(get_db)):
    db_bill = db.query(models.Bill).filter(models.Bill.id == bill_id).first()
    if not db_bill: raise HTTPException(status_code=404, detail="Not found")
    db_bill.billname = bill.billName
    db_bill.itemdesc = bill.itemDescription
    db_bill.amount = bill.amount
    db_bill.duedate = bill.dueDate
    db.commit()
    return db_bill

# --------------------------------------------------------
# GOALS ROUTES
# --------------------------------------------------------
@app.post("/goals")
def add_goal(goal: schemas.GoalCreate, db: Session = Depends(get_db)):
    db_goal = models.Goal(goalName=goal.goalName, amount=goal.targetAmount, user_id=goal.user_id)
    db.add(db_goal)
    db.commit()
    db.refresh(db_goal)
    return db_goal

@app.get("/goals/{user_id}")
def get_goals(user_id: int, db: Session = Depends(get_db)):
    return db.query(models.Goal).filter(models.Goal.user_id == user_id).all()

@app.delete("/goals/{goal_id}")
def delete_goal(goal_id: int, db: Session = Depends(get_db)):
    goal = db.query(models.Goal).filter(models.Goal.id == goal_id).first()
    if not goal: raise HTTPException(status_code=404, detail="Not found")
    db.delete(goal)
    db.commit()
    return {"message": "Deleted"}

@app.put("/goals/{goal_id}")
def update_goal(goal_id: int, goal: schemas.GoalCreate, db: Session = Depends(get_db)):
    db_goal = db.query(models.Goal).filter(models.Goal.id == goal_id).first()
    if not db_goal: raise HTTPException(status_code=404, detail="Not found")
    db_goal.goalName = goal.goalName
    db_goal.amount = goal.targetAmount
    db.commit()
    return db_goal