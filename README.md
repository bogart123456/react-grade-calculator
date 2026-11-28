# React Grade Calculator with Jenkins CI/CD

Final project for Software Quality Engineering. A small React application, a Jenkins Multibranch Pipeline for continuous integration, and a parameterized Jenkins Pipeline that deploys an archived artifact to Docker.

## The application

The app calculates a final grade from three weighted scores.

| Component | Weight |
| --------- | ------ |
| Quiz      | 30%    |
| Exam      | 50%    |
| Project   | 20%    |

It shows the weighted score and the letter grade (A, B, C, D, F), keeps the last five results in browser storage, and rejects scores that are missing, not numeric, or outside 0 to 100.

Source: `src/grade.js` holds the calculation, `src/App.jsx` holds the screen, and the tests are next to them.

## Repository layout

| Path                        | Purpose                                              |
| --------------------------- | ---------------------------------------------------- |
| `src/`                      | React source and automated tests                     |
| `Jenkinsfile`               | CI Multibranch Pipeline definition                   |
| `Jenkinsfile.cd`            | Parameterized CD Pipeline definition                 |
| `Dockerfile`, `nginx.conf`  | Runtime image used by CD to serve the build          |
| `sonar-project.properties`  | SonarQube project key and LCOV coverage path         |
| `infra/`                    | Docker Compose stack for Jenkins and SonarQube       |

## Branches

| Branch              | Purpose               | Pipeline behavior                                             |
| ------------------- | --------------------- | ------------------------------------------------------------- |
| `main`              | Stable application    | Checkout, test, coverage, analysis, gate, build, archive      |
| `develop`           | Integration           | Checkout, test, coverage, build                               |
| `feature/grade-scale` | Feature development | Checkout, test, coverage                                      |

## CI stages

1. Checkout
2. Install and Test (`npm ci`, `npm test`)
3. Generate Coverage (LCOV report archived)
4. SonarQube Analysis (main only)
5. Quality Gate (main only, waits for the SonarQube report)
6. Build (main and develop)
7. Archive Artifact (main only, `react-app-<BUILD_NUMBER>.tar.gz`)

A failing test stops the pipeline. A failed quality gate stops the build and archive stages on main.

## CD pipeline

`react-app-cd` takes two parameters.

| Parameter         | Meaning                                             |
| ----------------- | --------------------------------------------------- |
| `CI_BUILD_NUMBER` | The main branch CI build whose artifact is deployed |
| `ENVIRONMENT`     | DEV, TEST, ACC or PROD                              |

Ports: DEV 8081, TEST 8082, ACC 8083, PROD 8084. Each environment runs its own container (`react-app-dev`, `react-app-test`, `react-app-acc`, `react-app-prod`). CD copies the artifact from `react-app/main`, extracts it, builds the image from the packaged `dist` folder, and starts the container. The React source is not rebuilt in CD.

## Run locally

```bash
npm ci
npm test
npm run coverage
npm run build
npm run dev
```

The app is then on http://localhost:5173.

## Infrastructure

```bash
cd infra
docker compose up -d db sonarqube
# create the SonarQube token, then put it in infra/.env as SONAR_TOKEN=...
# also put a GitHub token as GITHUB_TOKEN=... and choose an admin password as
# JENKINS_ADMIN_PASSWORD=... in the same file
docker compose up -d --build jenkins
```

Jenkins: http://localhost:8080 (user admin, password from `infra/.env`)
SonarQube: http://localhost:9000

The quality gate is named `SQE 80 percent coverage` and fails when overall coverage is below 80 percent.

## Notes

`node_modules`, `dist`, `coverage`, and secrets are not committed. The SonarQube token lives only in `infra/.env`, which is ignored by Git.
