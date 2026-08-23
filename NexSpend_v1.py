import csv
print("..........NexSpend..........\nENTER --\n1 Add Expenses\n2. View Expenses\n3. Search by Category\n4. View total spending\n5. Exit")
choice=input()
if choice=="1":
    print("Add expenses")
    expense_amt=float(input("enter expense amount ₹"))
    category=input("Enter category")
    date=input("Enter date (DD-MM-YYYY)")
    print("Expense added succesfully✅\nAMOUNT : ",expense_amt,"C\nATEGORY : ",category,"\nDATE : ",date)
    file=open("expense.txt",'a')
    file.write(f"{expense_amt},{category},{date}\n")
    file.close()
elif choice=="2":
    #print("View expenses")
     file=open("expense.txt",'r')
     for line in file:
         expense_amt,category,date=line.strip().split(",")
         print("AMOUNT --> ",expense_amt,"\nCATEGORY --> ",category,"\nDATE --> ",date)
         print("-----------------------------------")
     file.close()
elif choice=="3":
    print("Search by category")
elif choice=="4":
    print("View total spendings")
    total=0
    file=open("expense.txt",'r')
    for line in file:
        expense_amt,category,date=line.strip().split(",")
        total=total+float(expense_amt)
    file.close()
    print("💰 Total spending : ₹",total)
elif choice=="5":
    print("Goodbye!!")
else:
    print("Invalid choice")




