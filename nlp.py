import os
import time
from google import genai

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


def get_answer(question):
    prompt = f"""
You are AI StudyMate, an AI learning assistant for BCA students.

Answer this question in simple student-friendly language.

Question:
{question}

Give a clear answer in 2-3 sentences.
"""

    for attempt in range(4):
        try:
            response = client.models.generate_content(
                model="gemini-3.5-flash-lite",
                contents=prompt
            )
            return response.text

        except Exception as e:
            print("Gemini attempt", attempt + 1, "failed:", e)

            if attempt < 3:
                time.sleep(2 ** attempt)
            else:
                raise


def summarize_pdf(text, language="English"):
    prompt = f"""
You are AI StudyMate, a multilingual study assistant.

IMPORTANT: Write the entire summary in the selected language: {language}.

- English: Use English.
- Kannada: Use Kannada script (ಕನ್ನಡ).
- Hindi: Use Devanagari script (हिन्दी).

Do not write the summary in English when Kannada or Hindi is selected.
Keep technical terms and formulas accurate. Explain important terms
in the selected language.

Create a clear, student-friendly exam revision summary.
Include headings, important points, definitions and formulas.
Use only information from the PDF. Do not invent facts.

PDF CONTENT:
{text[:20000]}
"""

    response = client.models.generate_content(
        model="gemini-3.1-flash-lite",
        contents=prompt
    )

    return response.text

