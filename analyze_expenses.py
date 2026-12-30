
import csv
from collections import defaultdict
from pathlib import Path

CSV_FILE = Path(__file__).parent / "data.csv"


def analyze_expenses():
    if not CSV_FILE.exists():
        print("Error: data.csv file was not found.")
        return

    expenses = []
    payer_totals = defaultdict(float)
    category_totals = defaultdict(float)

    try:
        with CSV_FILE.open("r", encoding="utf-8-sig", newline="") as file:
            reader = csv.DictReader(file)

            required_columns = {
                "expense_id", "date", "group_size", "total_bill",
                "payer", "category", "split_type", "per_person_share"
            }

            if not reader.fieldnames or not required_columns.issubset(reader.fieldnames):
                print("Error: CSV columns do not match the expected format.")
                return

            for row in reader:
                if not row["expense_id"].strip():
                    continue

                bill = float(row["total_bill"])
                group_size = int(row["group_size"])
                share = float(row["per_person_share"])

                if bill < 0 or group_size <= 0:
                    raise ValueError("Invalid bill amount or group size.")

                expenses.append(row)
                payer_totals[row["payer"]] += bill
                category_totals[row["category"]] += bill

    except (ValueError, KeyError) as error:
        print(f"Error in CSV data: {error}")
        return
    except OSError as error:
        print(f"Could not read CSV: {error}")
        return

    if not expenses:
        print("No expense records found.")
        return

    total = sum(float(row["total_bill"]) for row in expenses)
    average = total / len(expenses)

    print("\n" + "=" * 45)
    print("       GUILD EXPENSE ANALYSIS")
    print("=" * 45)

    print(f"\nTotal expense records : {len(expenses)}")
    print(f"Total group spending  : Rs. {total:,.2f}")
    print(f"Average bill amount   : Rs. {average:,.2f}")

    print("\nPAYER-WISE SPENDING")
    print("-" * 45)
    for payer, amount in sorted(payer_totals.items()):
        print(f"{payer:<18} Rs. {amount:,.2f}")

    print("\nCATEGORY-WISE SPENDING")
    print("-" * 45)
    for category, amount in sorted(category_totals.items()):
        print(f"{category:<18} Rs. {amount:,.2f}")

    print("\nRECENT EXPENSE RECORDS")
    print("-" * 45)
    for row in expenses[-5:]:
        print(
            f"{row['expense_id']} | {row['date']} | "
            f"Rs. {float(row['total_bill']):,.2f} | "
            f"Payer: {row['payer']}"
        )

    print("\n" + "=" * 45)


if __name__ == "__main__":
    analyze_expenses()
