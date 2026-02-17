import Link from "next/link";

const features = [
  {
    icon: "📻",
    title: "Listen to ATC",
    desc: "Hear realistic ATC transmissions via text-to-speech.",
  },
  {
    icon: "🎙️",
    title: "Push to Talk",
    desc: "Hold the PTT button and speak your readback out loud.",
  },
  {
    icon: "🤖",
    title: "AI Grading",
    desc: "Whisper transcribes your speech. Claude grades it against FAA standards.",
  },
  {
    icon: "📊",
    title: "Detailed Feedback",
    desc: "See exactly what you got right and wrong — callsign, altitude, frequency, and more.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-[80vh] flex flex-col justify-center">
      {/* Hero */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 bg-cockpit-panel border border-cockpit-green/30 text-cockpit-green text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-cockpit-green animate-pulse" />
          MVP — Training Mode Active
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-white mb-4 leading-tight">
          ATC Radio{" "}
          <span className="text-cockpit-green">Trainer</span>
        </h1>

        <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed mb-8">
          Practice real-world ATC radio calls. Listen, respond out loud, and get
          instant AI-powered feedback on your FAA phraseology.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/scenarios"
            className="w-full sm:w-auto bg-cockpit-green hover:bg-green-400 text-black font-bold py-4 px-8 rounded-lg text-lg transition-colors shadow-[0_0_20px_rgba(0,255,136,0.3)] hover:shadow-[0_0_30px_rgba(0,255,136,0.5)]"
          >
            Start Training →
          </Link>
          <a
            href="#how-it-works"
            className="text-gray-400 hover:text-white transition-colors text-sm"
          >
            How it works ↓
          </a>
        </div>
      </div>

      {/* Feature grid */}
      <div id="how-it-works" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
        {features.map((f, i) => (
          <div
            key={i}
            className="bg-cockpit-panel border border-cockpit-border rounded-lg p-5 text-center hover:border-cockpit-blue transition-colors"
          >
            <div className="text-3xl mb-3">{f.icon}</div>
            <h3 className="text-white font-semibold text-sm mb-2">{f.title}</h3>
            <p className="text-gray-500 text-xs leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* CRAFT reminder */}
      <div className="border border-cockpit-border bg-cockpit-panel rounded-lg p-6">
        <h3 className="text-cockpit-amber font-semibold text-sm uppercase tracking-widest mb-4 text-center">
          CRAFT — IFR Clearance Format
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {[
            { letter: "C", word: "Clearance Limit", desc: "Destination airport" },
            { letter: "R", word: "Route", desc: "SIDs, airways, waypoints" },
            { letter: "A", word: "Altitude", desc: "Initial & cruise altitude" },
            { letter: "F", word: "Frequency", desc: "Departure control freq." },
            { letter: "T", word: "Transponder", desc: "Squawk code" },
          ].map((item) => (
            <div key={item.letter} className="text-center">
              <div className="text-3xl font-black text-cockpit-green mb-1">{item.letter}</div>
              <div className="text-white text-xs font-semibold">{item.word}</div>
              <div className="text-gray-500 text-xs">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
