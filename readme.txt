Create project cloud computing : order ticket event 
- The problem requires scalability (in terms of the number of concurrent users, request traffic, and data size).
- The solution needs to utilize cloud technology to scale the application.
- Generate load/data based on different scaling scenarios of the system.
- Include statistical metrics on the system's response to different load models.

| Container  | **Docker Desktop**    
| Kubernetes | **Minikube**         
| CLI        | **kubectl**         
| Backend    | **Node.js + Express** 
| Load test  | **k6**               
| Metric     | **metrics-server**  
Frontend Web Demo Walkthrough
I have created a complete React frontend for the Ticket Event System. Due to missing local Node.js and non-running Docker daemon, I could not start the application for you. Please follow the steps below to run it.

Prerequisites
Node.js (v16 or higher)
npm (usually bundled with Node.js)
Setup and Run
1. Start the Backend
Open a terminal in the project root:


Start Minikube:

bash
minikube start
Enable Metrics Server (optional, for HPA):

bash
minikube addons enable metrics-server
Build Images in Minikube: Important: This builds images inside Minikube's Docker daemon.

Bash (Git Bash / WSL):

bash
eval $(minikube -p minikube docker-env)
PowerShell:

powershell
& minikube -p minikube docker-env --shell powershell | Invoke-Expression
Then Build:

bash
docker build -t ticket-event-system-backend:latest .
docker build -t ticket-event-system-frontend:latest ./frontend
Deploy:

bash
kubectl apply -f k8s/
Access the App:

bash
minikube service frontend-service
Note for Windows/Docker Driver: This command will output a URL like http://127.0.0.1:xxxxx. Keep the terminal window open to keep the tunnel active. Open that URL in your browser.

Load Testing (k6)
To demonstrate the Horizontal Pod Autoscaler (HPA), you can run a load test. We will run k6 as a temporary pod inside your cluster so it can talk to the backend directly.

Run this command:

Bash (Git Bash / WSL):

bash
kubectl run k6-load-test --rm -i --image=grafana/k6 --restart=Never -- run -e BASE_URL=http://backend:3000 - < k6/load-test.js
PowerShell:

powershell
Get-Content k6/load-test.js | kubectl run k6-load-test --rm -i --image=grafana/k6 --restart=Never -- run -e BASE_URL=http://backend:3000 -
Observe HPA: In another terminal, watch the scaling happen:

bash
kubectl get hpa -w
Visualize with Grafana
Deploy Monitoring Stack (Prometheus, Grafana, & permissions):

bash
kubectl apply -f k8s/monitoring/
Note: This includes 
prometheus-rbac.yaml
 to fix "forbidden" errors.

Update Backend Deployment (to allow scraping):

bash
kubectl apply -f k8s/backend-deployment.yaml
Open Grafana:

bash
minikube service grafana-service
(Remember to check terminal output for the dynamic URL)

Login: User: admin, Password: admin (default).

Connect Prometheus:

Go to Connections -> Data Sources -> Add data source.
Select Prometheus.
URL: http://prometheus-service:8080
Click Save & Test.
Create Dashboard:

Dashboards -> New.
Query: rate(http_requests_total[1m]) to see request rate.
Visualize Pod Count (HPA Scaling):

Add another Panel.
Query: count(up{app="ticket-app"})
This will show the number of Backend pods running. As the load test runs, you should see this number go up!