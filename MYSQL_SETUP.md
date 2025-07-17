# MySQL Remote-Zugriff einrichten

## Problem
Der Fehler "Access denied for user 'root'@'192.168.178.80'" bedeutet, dass MySQL keine Remote-Verbindungen erlaubt.

## Lösung

### 1. Auf dem MySQL-Server (192.168.178.150) einloggen
```bash
ssh user@192.168.178.150
mysql -u root -p
```

### 2. Remote-Zugriff erlauben
```sql
-- Option A: Für root-Benutzer von überall (weniger sicher)
GRANT ALL PRIVILEGES ON *.* TO 'root'@'%' IDENTIFIED BY '';
FLUSH PRIVILEGES;

-- Option B: Für root-Benutzer nur von deiner IP (sicherer)
GRANT ALL PRIVILEGES ON *.* TO 'root'@'192.168.178.80' IDENTIFIED BY '';
FLUSH PRIVILEGES;

-- Option C: Neuen Benutzer für die App erstellen (empfohlen)
CREATE USER 'timeshare'@'%' IDENTIFIED BY 'sicheres_passwort';
GRANT ALL PRIVILEGES ON timeshare.* TO 'timeshare'@'%';
FLUSH PRIVILEGES;
```

### 3. MySQL-Konfiguration anpassen
Bearbeite `/etc/mysql/mysql.conf.d/mysqld.cnf` oder `/etc/mysql/my.cnf`:

```bash
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
```

Ändere oder kommentiere aus:
```
#bind-address = 127.0.0.1
bind-address = 0.0.0.0
```

### 4. MySQL neu starten
```bash
sudo systemctl restart mysql
# oder
sudo service mysql restart
```

### 5. Firewall prüfen
```bash
# UFW (Ubuntu)
sudo ufw allow 3306/tcp

# iptables
sudo iptables -A INPUT -p tcp --dport 3306 -j ACCEPT
```

## Lokale Entwicklung mit lokaler MySQL

Falls du lokal entwickeln möchtest, erstelle eine `.env` Datei:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=dein_passwort
DB_NAME=timeshare
```

Die Datenbank und Tabellen werden automatisch beim ersten Start erstellt!
