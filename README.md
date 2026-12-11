# Aadhaar OCR

A web application that extracts information from the front and back of Aadhaar cards using Optical Character Recognition (OCR). Users can upload both images, process them through an API, and view the extracted details in the browser.

## Features

- Upload front and back Aadhaar card images.
- Preview uploaded images before processing.
- Extract details such as name, date of birth, gender, Aadhaar number, address, and pincode.
- Display the extracted information in an organised format.
- Validate uploaded files and handle processing errors.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js, TypeScript
- **Image Processing:** Sharp
- **OCR:** Tesseract.js (English)
- **Database:** Not required; results are returned directly to the frontend.

## Demo

- **Live Application:** [Live Application](https://aadhaar-extractor-phi.vercel.app)
- **Backend Health Check:** [Backend Health Check](https://aadhaar-ocr-system-production.up.railway.app/health)

## Getting Started

### Requirements

- Node.js 20 or later
- npm

### 1. Clone the repository

```bash
git clone https://github.com/mhdshamshad/aadhaar-ocr-system.git
cd aadhaar-ocr-system
```

### 2. Start the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory:

```env
PORT=3005
BASE_URL=http://localhost:3005
CLIENT_URL=http://localhost:5176
```

Start the backend:

```bash
npm run dev
```

The API will be available at `http://localhost:3005`.

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env.local` file inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:3005/api
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5176` in your browser. If Vite displays a different port, use the URL shown in the terminal.

## API

### `POST /api/documents/aadhaar/parse`

Processes the front and back Aadhaar card images.

**Request:** `multipart/form-data`

| Field | Required | Description |
|---|---|---|
| `front` | Yes | Front-side Aadhaar image |
| `back` | Yes | Back-side Aadhaar image |

**Supported formats:** JPEG, PNG, WebP

**Maximum file size:** 5 MB per image.

**Response:** Returns an API response containing the extracted Aadhaar details, including name, date of birth, gender, Aadhaar number, address, pincode, and mobile number (if available).

## Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Railway

Configure the following environment variables in the respective hosting platforms.

**Railway (Backend)**

```env
CLIENT_URL=https://aadhaar-extractor-phi.vercel.app
BASE_URL=https://aadhaar-ocr-system-production.up.railway.app
```

Use the `PORT` provided by Railway.

**Vercel (Frontend)**

```env
VITE_API_URL=https://aadhaar-ocr-system-production.up.railway.app/api
```

## Notes

- Uploaded images are processed in memory and are not saved to a database.
- Tesseract may download its English language data during the first OCR request. The data is cached in the operating system's temporary directory.
- OCR results are based on text recognition and pattern matching. Accuracy may vary depending on image quality and card orientation. Always review the extracted information.

## Privacy

Aadhaar images and extracted details contain sensitive personal information. Only upload images you are authorised to process. Avoid sharing screenshots or recordings containing real Aadhaar details.

## Project Status

The core upload, image processing, OCR, data extraction, and result display flow is implemented. Automated backend tests have not yet been added.