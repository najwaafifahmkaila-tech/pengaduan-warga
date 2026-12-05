mkdir pengaduan
cd pengaduan
mkdir -p api frontend nginx uploads
ls -la
find . -maxdepth 2 -type d
cd ~
mkdir portainer
cd portainer
nano docker-compose.yml
docker compose up -d
groups
sudo usermod -aG docker $USER
exit
cd ~/portainer
docker compose up -d
docker ps
cd ~/kosan-project
docker compose down -v --rmi all
docker ps -a
ls
docker compose down -v --rmi all
docker ps -a
docker rm -f kosan-ftp kosan-phpmyadmin
docker system prune -a
cd ~
rm -rf ~/kosan-project
docker ps -a
ls -d ~/kosan-project
sudo rm -rf ~/kosan-project
docker ps -a
ls ~
docker ps -a
ls ~
docker rm -f kosan-roundcube kosan-mail kosan-db kosan-admin kosan-web kosan-samba kosan-ftp kosan-nginx kosan-phpmyadmin kosan-dns
docker ps -a
docker restart portainer
docker logs portainer
docker logs portainer 2>&1 | grep -i token
docker restart portainer
docker logs portainer 2>&1 | grep -i token
cd ~/pengaduan
ls
cd api
nano package.json
nano server.js
cd ..
find . -maxdepth 2 -type f
cd api
nano package.json
nano server.js
nano package.json
nano server.js
cd ..
find . -maxdepth 2 -type f
cd api
ls -la
cd ..
find . -maxdepth 2 -type f
mkdr dns
mkdir dns
nano named.conf
nano forward
cd ~/api
cd api
nano package.json
nano server.js
cd ..
ls -;a
ls -la
cd portainer
cd ~
cd portainer
nano docker-compose.yml
cd ~
cd pengaduan
nano compose.yml
cd dns
nano named.conf
nano forward
cd ~/pengaduan
nano compose.yaml
sudo docker compose up -d --force-recreate
sudo docker ps
nslookup pengaduan.com 192.168.56.20
nslookup www.pengaduan.com 192.168.56.20
nano .env
mkdir -p mongo-init
nano mongo-init/init.sh
nano compose.yaml
sudo docker compose up -d mongodb
sudo docker compose ps
grep -c avx /proc/cpuinfo
nano compose.yaml
nano mongo-init/init.sh
sudo docker compose down -v
sudo docker compose up -d
sudo docker compose ps
sudo docker exec -it pengaduan-mongo mongo -u pengaduan_user -p pengaduan_password --authenticationDatabase pengaduan pengaduan
sudo docker logs pengaduan-mongo 2>&1 | grep -iE "init|createUser|Successfully added|error" | head
sudo docker exec -it pengaduan-mongo mongo -u admin -p admin_password --authenticationDatabase admin
sudo docker compose down -v
sudo docker volume ls
sudo docker volume rm pengaduan_mongo_data
cat .env
cat mongo-init/init.sh
ls -l mongo-init/
nano .env
grep -A12 "mongodb:" compose.yaml
nano compose.yaml
sudo docker compose config | grep -E "DB_|MONGO_INITDB"
sudo docker compose down -v
sudo docker compose up -d mongodb
sudo docker compose ps
sudo docker exec -it pengaduan-mongo mongo -u pengaduan_user -p user123 --authenticationDatabase pengaduan pengaduan
sudo docker compose ps
sudo docker logs pengaduan-mongo 2>&1 | grep -iE "init.sh|Successfully added"
sudo docker exec -it pengaduan-mongo mongo -u pengaduan_user -p user123 --authenticationDatabase pengaduan pengaduan
mkdir -p database
nano database/01-schema.js
sudo docker exec -it pengaduan-mongo mongo -u pengaduan_user -p user123 --authenticationDatabase pengaduan pengaduan
nano database/01-schema.js
sudo docker exec -i pengaduan-mongo mongo -u pengaduan_user -p user123 --authenticationDatabase pengaduan pengaduan < database/01-schema.js
sudo docker exec -it pengaduan-mongo mongo -u pengaduan_user -p user123 --authenticationDatabase pengaduan pengaduan --eval "
print('Collection:'); printjson(db.getCollectionNames());
print('Total pengaduan: ' + db.pengaduans.countDocuments());
print('Index:'); printjson(db.pengaduans.getIndexes());
"
sudo docker exec -it pengaduan-mongo mongo -u pengaduan_user -p user123 --authenticationDatabase pengaduan pengaduan --eval "
print('Collection:'); printjson(db.getCollectionNames());
print('Total pengaduan: ' + db.pengaduans.countDocuments({}));
print('Index:'); printjson(db.pengaduans.getIndexes());
"
sudo docker exec -i pengaduan-mongo mongo -u pengaduan_user -p user123 --authenticationDatabase pengaduan pengaduan < database/01-schema.js
cd api
nano package.json
nano server.js
nano .dockerignnore
nano .dockerignore
nano Dockerfile
cd ~/pengaduan
nano compose.yaml
sudo docker compose up -d --build
nano compose.yaml
sudo docker compose config
