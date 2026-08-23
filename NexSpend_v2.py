import csv
def add_expense():
        print("Add expenses")
        expense_amt=float(input("enter expense amount ₹"))
        category=input("Enter category")
        date=input("Enter date (DD-MM-YYYY)")
        print("Expense added succesfully✅\nAMOUNT : ",expense_amt,"C\nATEGORY : ",category,"\nDATE : ",date)
        file=open("expense.txt",'a')
        file.write(f"{expense_amt},{category},{date}\n")
        file.close()
        print()
def view_expenses():
      file=open("expense.txt",'r')
      count=0
      highest=0
      for line in file:
            expense_amt,category,date=line.strip().split(",")
            expense_amt=float(expense_amt)
            if expense_amt>highest:
                 highest=expense_amt
            print("AMOUNT --> ",expense_amt,"\nCATEGORY --> ",category,"\nDATE --> ",date)
            print("-----------------------------------")
            count+=1
      print("Highest expense : ₹",highest)
      file.close()
      print("Total expenses recorded : ",count)
def search_byCategory():
    search_cat=input("Search by category")
    file=open("expense.txt",'r')
    for line in file:
        expense_amt,category,date=line.strip().split(",")
        if category.lower()==search_cat.lower():
          print("AMOUNT --> ",expense_amt,"\nCATEGORY --> ",category,"\nDATE --> ",date)
          print("-----------------------------------")
 
    file.close()
    print() 
def view_total_spending():
        total=0
        file=open("expense.txt",'r')
        for line in file:
            expense_amt,category,date=line.strip().split(",")
            total+=float(expense_amt)
        file.close()
        print("💰 Total spending : ₹",total)
        print()

while True:
    print("..........NexSpend..........\nENTER --\n1 Add Expenses\n2. View Expenses\n3. Search by Category\n4. View total spending\n5. Exit")
    choice=input()
    if choice=="1":
          add_expense()
    elif choice=="2":
          view_expenses()
    elif choice=="3":
          search_byCategory()
    elif choice=="4":
          view_total_spending()
    elif choice=="5":
          print("Thank you for using NexSpend!👋")
          break
          print()
    else:
         print("Invalid choice")
          

    
