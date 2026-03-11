# AI-Powered Daily Planner Generator

A stunning, professional web application built with Next.js 15 that allows you to easily generate highly customizable, high-resolution daily, weekly, and student planners. Bring your planners to life with beautiful AI-generated decorative borders powered by Hugging Face models perfectly blended into the planner layout.

## ✨ Features

*   **Customizable Layouts:** Choose from 4 perfectly crafted grid structures:
    *   **Daily:** Detailed hourly schedule, priorities, to-do list, habit tracker, hydration, and gratitude.
    *   **Weekly:** 7-day spread with dedicated sections for weekly goals, habits, and notes.
    *   **Student:** Class schedule table, assignments due, study goals, exam prep, and lecture notes.
    *   **Minimalist:** Clean 3-column design focusing on top tasks, gratitude, and open notes space.
*   **Multiple Page Sizes:** Generate perfect print-ready layouts for A4, A5, US Letter, and iPad dimensions.
*   **Beautiful Color Themes:** Switch seamlessly between Minimalist (Clean/Print Friendly), Dark Mode, Cute pinks, Pastel tones, and sleek Modern aesthetics.
*   **AI Art Integration:** Describe any border styling you want (e.g. "watercolor spring flowers"), and our integration with the blazing-fast `FLUX.1-schnell` model will create a seamless, non-intrusive beautiful decorative background for your planner!
*   **High-Quality Exports:** Download your generated planner instantly as a clean PNG or crisp PDF ready for print or digital notes apps like GoodNotes/Notability.
*   **Toggleable Sections:** Easily hide or show specific sections (like Gratitude, Habits, Schedule) depending on your needs for the day.

## 🚀 Tech Stack

*   **Framework:** Next.js 15 (App Router), React
*   **Styling:** Pure Vanilla CSS (custom design system via CSS variables)
*   **Icons:** Lucide React
*   **Image Generation:** Hugging Face Inference API (`router.huggingface.co/hf-inference` using `FLUX.1-schnell`)
*   **Export Tools:** `html2canvas` for precise view rendering, `jspdf` for high-quality PDF generation.

## 🛠️ Getting Started

First, ensure you have Node.js installed, then clone the repository and install dependencies:

```bash
git clone https://github.com/yourusername/daily-planner.git
cd daily-planner
npm install
```

### Environment Variables

To enable the AI art generation, you need a free Hugging Face API key.

1.  Create a Hugging Face account and grab an Access Token.
2.  Create a `.env.local` file at the root of the project.
3.  Add your token:

```env
HUGGINGFACE_API_KEY=hf_YourHuggingFaceApiKeyHere
```
*(If no API key is provided, the app will gracefully fall back to providing a stunning high-quality placeholder image).*

### Running the Development Server

Start the local server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result. The app features real-time preview scaling that perfectly matches your selected physical paper dimensions.

## 🎨 How to Use

1.  **Select your Layout:** Choose Daily, Weekly, Student, or Minimalist in the left sidebar.
2.  **Pick your Size & Theme:** Select the dimensions (A4/A5/Letter/iPad) and your preferred color palette.
3.  **Customize Sections:** Toggle specific boxes on or off depending on what you need to track.
4.  **Add AI Decoration:** Enter a prompt like "aesthetic celestial borders, gold and midnight blue" and click *Generate AI Art*.
5.  **Export:** Click *Export PNG* or *Export PDF* to save your high-resolution planner!

## 📝 License

This project is open-source and available under the [MIT License](LICENSE).
