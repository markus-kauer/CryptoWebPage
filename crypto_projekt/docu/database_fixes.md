auf der mysqlconsole:
mysql -u root -p

SHOW GRANTS FOR 'cryptonpc'@'localhost';

GRANT ALL PRIVILEGES ON cryptonpc.* TO 'cryptonpc'@'localhost' IDENTIFIED BY 'da213ay21ab';
FLUSH PRIVILEGES;

Installation:

mysqlconfigurator downloaden.
in vscode: mysql mtxr.sqltools-driver-mysql     mtxr.sqltools

dann in mysqlconfig:

CREATE USER 'cryptonpc'@'localhost' IDENTIFIED BY 'da213ay21ab';

SHOW DATABASES;

CREATE DATABASE cryptonpc;
GRANT ALL PRIVILEGES ON cryptonpc.* TO 'cryptonpc'@'localhost';
FLUSH PRIVILEGES;
