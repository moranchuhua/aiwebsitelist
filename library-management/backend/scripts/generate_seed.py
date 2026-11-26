"""生成可直接在 MySQL 8 导入的中文演示数据 SQL。"""
from pathlib import Path

BOOKS = [
    ("活着", "余华", 1), ("平凡的世界", "路遥", 1), ("百年孤独", "加西亚·马尔克斯", 1), ("围城", "钱锺书", 1),
    ("Python 编程：从入门到实践", "埃里克·马瑟斯", 2), ("流畅的 Python", "卢西亚诺·拉马略", 2),
    ("深入理解计算机系统", "兰德尔·布莱恩特", 2), ("算法图解", "阿迪蒂亚·巴尔加瓦", 2),
    ("人类简史", "尤瓦尔·赫拉利", 3), ("万历十五年", "黄仁宇", 3), ("中国历代政治得失", "钱穆", 3), ("史记", "司马迁", 3),
    ("时间简史", "史蒂芬·霍金", 4), ("宇宙", "卡尔·萨根", 4), ("从一到无穷大", "乔治·伽莫夫", 4), ("物种起源", "查尔斯·达尔文", 4),
    ("经济学原理", "格里高利·曼昆", 5), ("小岛经济学", "彼得·希夫", 5), ("国富论", "亚当·斯密", 5),
    ("艺术的故事", "贡布里希", 6), ("美的历程", "李泽厚", 6), ("设计中的设计", "原研哉", 6),
    ("苏菲的世界", "乔斯坦·贾德", 7), ("理想国", "柏拉图", 7), ("乡土中国", "费孝通", 7), ("社会契约论", "卢梭", 7),
    ("被讨厌的勇气", "岸见一郎", 8), ("思考，快与慢", "丹尼尔·卡尼曼", 8), ("蛤蟆先生去看心理医生", "罗伯特·戴博德", 8), ("终身成长", "卡罗尔·德韦克", 8),
]


def quote(value):
    """转义固定演示文本中的 SQL 字符。"""
    return "'" + str(value).replace("'", "''") + "'"


def main():
    """生成书目、读者和相对日期借阅数据，所有 ISBN 均为演示编号。"""
    lines = ["-- 仅向空库导入，密码统一 123456，出版信息和 ISBN 为模拟数据。", "USE library_management;", "START TRANSACTION;"]
    lines.append("INSERT INTO users (id,username,password,name,role,phone,email) VALUES (1,'admin','123456','图书管理员','admin','','admin@example.com');")
    names = ["林知夏", "陈书言", "李明", "王悦", "赵晨", "刘雨桐", "周子涵", "吴思远", "徐安宁", "孙嘉禾"]
    for index, name in enumerate(names, 1):
        lines.append(f"INSERT INTO users (id,username,password,name,role,phone,email) VALUES ({index + 1},'reader{index:02d}','123456',{quote(name)},'reader','1380000{index:04d}','reader{index:02d}@example.com');")
    for index, name in enumerate(["文学小说", "计算机技术", "历史文化", "自然科学", "经济管理", "艺术设计", "哲学社科", "心理成长"], 1):
        lines.append(f"INSERT INTO categories (id,name,description) VALUES ({index},{quote(name)},{quote('探索' + name + '领域的经典与新知')});")
    for index, (title, author, category) in enumerate(BOOKS, 1):
        base = f"9787100{index:05d}"
        checksum = (10 - sum(int(ch) * (1 if i % 2 == 0 else 3) for i, ch in enumerate(base)) % 10) % 10
        description = f"《{title}》馆藏演示书目。让阅读成为日常，在文字中发现更广阔的世界。出版日期、出版社与 ISBN 仅作功能测试。"
        lines.append(f"INSERT INTO books (id,title,isbn,author,publisher,publish_date,category_id,description,total_copies,available_copies) VALUES ({index},{quote(title)},'{base}{checksum}',{quote(author)},'演示出版社','2023-06-01',{category},{quote(description)},5,5);")
    # 历史归还记录覆盖近六个月，借期均为 30 天。
    for month in range(6):
        for offset in range(4):
            book_id = month * 4 + offset + 1
            user_id = (month + offset) % 10 + 2
            borrowed = f"DATE_SUB(DATE_SUB(NOW(), INTERVAL {month} MONTH), INTERVAL {offset + 10} DAY)"
            lines.append(f"INSERT INTO loans (user_id,book_id,status,applied_at,borrowed_at,due_at,returned_at,approved_by) VALUES ({user_id},{book_id},'returned',DATE_SUB({borrowed},INTERVAL 1 DAY),{borrowed},DATE_ADD({borrowed},INTERVAL 30 DAY),DATE_ADD({borrowed},INTERVAL 5 DAY),1);")
    for index, days in enumerate([35, 32, 20, 15, 8, 2], 1):
        lines.append(f"INSERT INTO loans (user_id,book_id,status,applied_at,borrowed_at,due_at,approved_by) VALUES ({index + 1},{index},'borrowed',DATE_SUB(NOW(),INTERVAL {days + 1} DAY),DATE_SUB(NOW(),INTERVAL {days} DAY),DATE_ADD(DATE_SUB(NOW(),INTERVAL {days} DAY),INTERVAL 30 DAY),1);")
    for user_id, book_id, status in [(2, 7, "pending"), (3, 8, "pending"), (4, 9, "pending"), (5, 10, "pending"), (2, 11, "cancelled"), (3, 12, "rejected")]:
        reason = "读者资料需要补充，请联系管理员" if status == "rejected" else ""
        approved = "1" if status == "rejected" else "NULL"
        lines.append(f"INSERT INTO loans (user_id,book_id,status,applied_at,reject_reason,approved_by) VALUES ({user_id},{book_id},'{status}',DATE_SUB(NOW(),INTERVAL 1 DAY),{quote(reason)},{approved});")
    lines.append("UPDATE books SET available_copies=total_copies-(SELECT COUNT(*) FROM loans WHERE loans.book_id=books.id AND loans.status='borrowed');")
    lines.append("COMMIT;")
    (Path(__file__).resolve().parents[1] / "sql" / "seed.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("seed.sql 已生成")


if __name__ == "__main__":
    main()
