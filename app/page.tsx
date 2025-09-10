import {
  LayoutDashboard,
  Hospital,
  FlaskConical,
  DatabaseZap,
  BookText,
  Activity,
  HeartPulse,
} from "lucide-react";
import { ReactNode } from "react";

// Define a specific type for the color keys to ensure type safety.
// This prevents using a color name that doesn't have a corresponding style.
type ButtonColor = "blue" | "green" | "purple" | "orange" | "teal" | "indigo" | "slate";

// Define the shape of a single card's data for type-checking the array.
interface CardInfo {
  title: string;
  icon: ReactNode;
  description: string;
  link?: string;
  linkLabel?: string;
  color?: ButtonColor; // Use the specific ButtonColor type
  links?: {
    href: string;
    label: string;
    color: ButtonColor; // Use the specific ButtonColor type here as well
  }[];
}

// Card data array, now strongly typed with CardInfo[]
const cardData: CardInfo[] = [
  {
    title: "Admin Dashboard",
    icon: <LayoutDashboard className="h-8 w-8 text-blue-500" />,
    description: "Manage user requests and provide human support.",
    link: "/dashboard",
    linkLabel: "Open Dashboard",
    color: "blue",
  },
  {
    title: "Medical Camp Info",
    icon: <Hospital className="h-8 w-8 text-green-500" />,
    description: "View and manage medical camp information.",
    link: "/api/medical-camp",
    linkLabel: "View Data",
    color: "green",
  },
  {
    title: "Test Features",
    icon: <FlaskConical className="h-8 w-8 text-purple-500" />,
    description: "Test advanced chatbot features and integrations.",
    link: "/api/test-advanced",
    linkLabel: "Test Features",
    color: "purple",
  },
  {
    title: "Seed Data",
    icon: <DatabaseZap className="h-8 w-8 text-orange-500" />,
    description: "Initialize the database with sample data.",
    links: [
      { href: "/api/test-gemini?createTestCharacter=true", label: "Seed Characters", color: "orange" },
      { href: "/api/medical-camp", label: "Seed Medical Data", color: "teal" },
    ],
  },
  {
    title: "API Documentation",
    icon: <BookText className="h-8 w-8 text-indigo-500" />,
    description: "Explore available API endpoints for developers.",
    link: "/api/test-advanced",
    linkLabel: "View APIs",
    color: "indigo",
  },
  {
    title: "System Status",
    icon: <Activity className="h-8 w-8 text-slate-500" />,
    description: "Check the real-time health and status of services.",
    link: "/api/webhook/line/health",
    linkLabel: "Health Check",
    color: "slate",
  },
];

// This is the key fix: Explicitly type the object with Record<KeyType, ValueType>.
// This tells TypeScript that any key of type ButtonColor will return a string value.
const buttonColorClasses: Record<ButtonColor, string> = {
  blue: "bg-blue-600 hover:bg-blue-700",
  green: "bg-green-600 hover:bg-green-700",
  purple: "bg-purple-600 hover:bg-purple-700",
  orange: "bg-orange-500 hover:bg-orange-600",
  teal: "bg-teal-500 hover:bg-teal-600",
  indigo: "bg-indigo-600 hover:bg-indigo-700",
  slate: "bg-slate-600 hover:bg-slate-700",
};


export default function Home() {
  return (
    <div className="flex flex-col items-center justify-between min-h-screen bg-slate-50 font-[family-name:var(--font-geist-sans)] text-slate-900">
      <main className="flex flex-col items-center w-full flex-1 px-4 sm:px-8 md:px-20 py-12 text-center">
        <div className="flex flex-col items-center gap-4 mb-12">
          <div className="flex items-center gap-3 text-blue-600">
            <HeartPulse size={48} strokeWidth={1.5} />
            <span className="text-5xl font-bold tracking-tighter bg-gradient-to-r from-blue-600 to-teal-400 bg-clip-text text-transparent">
              Siriraj Medical Camp 2025
            </span>
          </div>
          <p className="text-xl text-slate-600 max-w-2xl">
            An AI-Powered Information & Support System designed to streamline operations and enhance patient care.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-6xl">
          {cardData.map((card) => (
            <div
              key={card.title}
              className="group bg-white p-6 rounded-xl shadow-md hover:shadow-xl border border-slate-200/80 transform hover:-translate-y-1 transition-all duration-300 ease-in-out flex flex-col"
            >
              <div className="flex items-center gap-4 mb-4">
                {card.icon}
                <h2 className="text-xl font-semibold text-slate-800">{card.title}</h2>
              </div>
              <p className="text-slate-600 mb-6 flex-grow">{card.description}</p>

              {/* Conditional rendering for single or multiple links */}
              {card.link && card.color && (
                <a
                  href={card.link}
                  className={`inline-block text-white px-5 py-2.5 rounded-lg font-semibold transition-colors duration-200 ${buttonColorClasses[card.color]}`}
                >
                  {card.linkLabel}
                </a>
              )}
              {card.links && (
                <div className="space-y-3">
                  {card.links.map(link => (
                    <a
                      key={link.label}
                      href={link.href}
                      className={`block text-white px-5 py-2.5 rounded-lg font-semibold transition-colors duration-200 text-center ${buttonColorClasses[link.color]}`}
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </main>

      <footer className="w-full py-6 text-center text-slate-500">
        <p>&copy; {new Date().getFullYear()} Siriraj Medical Camp. All rights reserved.</p>
      </footer>
    </div>
  );
}