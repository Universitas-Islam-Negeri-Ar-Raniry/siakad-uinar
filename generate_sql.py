import json
import re

INPUT_FILE = "data.json"
OUTPUT_FILE = "insert.sql"
TABLE_NAME = "mst_wilayah"

def clean_string(value: str) -> str:
    """Bersihkan string dari spasi tidak perlu"""
    if value is None:
        return None
    value = value.strip()  # hapus spasi depan belakang
    value = re.sub(r'\s+', ' ', value)  # rapikan spasi di tengah
    value = value.replace("'", "''")  # escape single quote
    return value

def to_sql_value(value):
    """Convert ke format SQL"""
    if value is None:
        return "NULL"
    if isinstance(value, int):
        return str(value)
    return f"'{clean_string(value)}'"

def generate_insert(table_name: str, data: list):
    if not data:
        return ""

    columns = data[0].keys()
    column_str = ", ".join(columns)

    values_list = []
    for row in data:
        values = [to_sql_value(row.get(col)) for col in columns]
        values_list.append(f"({', '.join(values)})")

    values_str = ",\n".join(values_list)

    query = f"INSERT INTO {table_name} ({column_str}) VALUES\n{values_str};"
    return query

def main():
    # load JSON
    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        data = json.load(f)

    # generate SQL
    sql = generate_insert(TABLE_NAME, data)

    # simpan ke file
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        f.write(sql)

    print(f"✅ SQL berhasil dibuat di file: {OUTPUT_FILE}")

if __name__ == "__main__":
    main()