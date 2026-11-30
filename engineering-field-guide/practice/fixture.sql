CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, dept TEXT NOT NULL, salary INTEGER);
INSERT INTO employees VALUES (1,'Ada','IT',120),(2,'Ben','IT',120),(3,'Cy','IT',90),(4,'Dan','HR',100),(5,'Eve','HR',80),(6,'Fay','HR',NULL);
CREATE TABLE customers (id INTEGER PRIMARY KEY);
INSERT INTO customers VALUES (1),(2),(3);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), created_at TEXT NOT NULL, amount INTEGER NOT NULL);
INSERT INTO orders VALUES (1,1,'2026-01-01',10),(2,1,'2026-01-01',20),(3,2,'2026-01-02',15),(4,2,'2026-01-03',5),(5,NULL,'2026-01-04',7);
CREATE INDEX order_customer_date ON orders(customer_id,created_at,id);
CREATE INDEX order_date ON orders(created_at,id);
