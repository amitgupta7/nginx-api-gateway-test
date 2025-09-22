run: 
	sudo docker-compose up 

stop:
	sudo docker-compose down --remove-orphans

test:
	curl -v pve1-router-3001/v1/models
