# Phishing Awareness and Detection Platform

A web application that teaches users to recognise phishing and checks suspicious links and messages for warning signs.

## Objectives

- Raise awareness of common phishing techniques
- Help users check a URL or email before trusting it
- Test knowledge through quizzes and track progress

## Features

- **URL checker:** flags IP-address links, look-alike domains, extra subdomains, `@` symbols, URL shorteners and missing HTTPS
- **Message analyzer:** highlights urgent language, requests for passwords or payment, and mismatched links
- **Risk score:** rates each result Low, Medium or High and explains why
- **Learning modules:** email phishing, spear phishing, smishing and vishing
- **Quizzes:** "phishing or genuine?" questions with explanations
- **User accounts:** login and progress tracking
- **Reporting:** users submit suspicious links for admin review

## Tech Stack

| Layer | Technology |
|---|---|
| Front end | HTML, CSS, JavaScript |
| Back end | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Authentication | JWT, bcrypt |

## How Detection Works

1. The user submits a URL or message.
2. The server checks it against a set of rules.
3. Each matched rule adds to the risk score.
4. The result shows the risk level and the reasons.

A Low rating does not guarantee that a link is safe. Rule-based checks can miss new attacks.

## Project Structure

```
Phishing-Awareness-and-Detection-Platform/
├── public/            # Front-end pages, styles and scripts
├── src/
│   ├── config/        # Database setup
│   ├── controllers/   # Request handling
│   ├── detection/     # URL and message rules
│   ├── models/        # User, Report, QuizResult
│   ├── routes/        # API routes
│   └── server.js
├── .env.example
├── package.json
└── README.md
```

## Installation

```bash
git clone https://github.com/<your-username>/Phishing-Awareness-and-Detection-Platform.git
cd Phishing-Awareness-and-Detection-Platform
npm install
cp .env.example .env
npm start
```

Set these in `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/phishing_platform
JWT_SECRET=replace_with_a_long_random_string
```

Open `http://localhost:5000`.

## API Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Create an account | Public |
| POST | `/api/auth/login` | Log in | Public |
| POST | `/api/check/url` | Analyse a URL | Public |
| POST | `/api/check/message` | Analyse a message | Public |
| GET | `/api/quiz` | Get quiz questions | Logged-in users |
| POST | `/api/quiz/submit` | Submit answers | Logged-in users |
| POST | `/api/reports` | Report a suspicious link | Logged-in users |
| GET | `/api/reports` | Review reports | Admin only |

## Security and Ethics

- Submitted URLs are analysed as text and never opened by the server.
- Do not paste real passwords or personal data into the analyzer.
- The platform is for education and defence only.

## Future Enhancements

- Machine learning based detection
- Threat intelligence API integration
- Browser extension
- Multi-language support
