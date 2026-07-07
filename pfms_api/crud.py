from sqlalchemy.orm import Session
import models, schemas

def create_user(db: Session, user: schemas.UserCreate):
    db_user = models.User(username=user.username, password=user.password)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def authenticate_user(db: Session, user: schemas.UserCreate):
    return db.query(models.User).filter(models.User.username == user.username, models.User.password == user.password).first()

def create_account(db: Session, account: schemas.AccountCreate):
    db_account = models.Account(**account.dict())
    db.add(db_account)
    db.commit()
    return db_account

def create_bill(db: Session, bill: schemas.BillCreate):
    db_bill = models.Bill(**bill.dict())
    db.add(db_bill)
    db.commit()
    return db_bill

def create_goal(db: Session, goal: schemas.GoalCreate):
    db_goal = models.Goal(**goal.dict())
    db.add(db_goal)
    db.commit()
    return db_goal

def create_transaction(db: Session, transaction: schemas.TransactionCreate):
    db_transaction = models.Transaction(**transaction.dict())
    # Update account balance
    account = db.query(models.Account).filter(models.Account.id == transaction.account_id).first()
    if transaction.transactionType == "Deposit":
        account.balance += transaction.amount
    else:
        account.balance -= transaction.amount
    
    db.add(db_transaction)
    db.commit()
    return db_transaction
    
def get_user_dashboard(db: Session, user_id: int):
    accounts = db.query(models.Account).filter(models.Account.user_id == user_id).all()
    bills = db.query(models.Bill).filter(models.Bill.user_id == user_id).all()
    goals = db.query(models.Goal).filter(models.Goal.user_id == user_id).all()
    transactions = db.query(models.Transaction).filter(models.Transaction.user_id == user_id).all()
    return {"accounts": accounts, "bills": bills, "goals": goals, "transactions": transactions}