import { QuizTemplate } from './quiz-template'

export default function Instructions() {
  return <div className="mx-auto max-w-4xl pb-12 animate-in">
    <header className="mb-8">
      <p className="eyebrow">      Skapa en kategori</p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Lägg till egna quiz</h1>
            <p className="text-muted mt-3 max-w-2xl leading-relaxed">Varje mapp i <code>data</code> blir en kategori. Varje JSON-fil i den mappen blir ett quiz.</p>
    </header>
    <ol className="mb-8 grid gap-4 sm:grid-cols-3">
      <li className="glass-soft p-5"><span className="eyebrow">      01 · Kategori</span><p className="mt-3 font-semibold">Skapa en ny mapp i <code>data</code>.</p></li>
            <li className="glass-soft p-5"><span className="eyebrow">02 · Quizfil</span><p className="mt-3 font-semibold">Skapa <code>quiz1.json</code> i din nya mapp.</p></li>
            <li className="glass-soft p-5"><span className="eyebrow">03 · Lägg till frågor</span><p className="mt-3 font-semibold">Klistra in formatet nedan, ändra värdena och uppdatera Hem.</p></li>
    </ol>
    <QuizTemplate />
    <p className="text-muted mt-5 text-sm">Varje fråga behöver 2–4 svarsalternativ och exakt ett <code>is_correct: true</code>. Lägg till fler frågor i listan vid behov.</p>
    <section className="glass-soft mt-8 p-5 sm:p-6" aria-labelledby="session-limits-title">
      <h2 id="session-limits-title" className="text-lg font-bold">      Tidsgräns för rum</h2>
            <p className="text-muted mt-2 leading-relaxed">Quiz och omröstningar stängs automatiskt en timme efter att de skapats. Ett quizrum slutar ta emot svar och visar ett meddelande om att det stängts. En omröstning slutar ta emot röster och visar sina slutresultat. Starta ett nytt rum för att fortsätta efter tidsgränsen.</p>
    </section>
  </div>
}
