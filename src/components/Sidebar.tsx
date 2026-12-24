import { SquarePen } from "lucide-react"

function Logo() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map(angle => (
        <path key={angle} transform={`rotate(${angle} 10 10)`}
          d="M7.2 11.62V5.6l4.1-2.37a4.5 4.5 0 0 1 6.72 4.17" />
      ))}
    </svg>
  )
}

export default function Sidebar() {
  return (
    <aside>
      <button aria-label="ChatGPT"><Logo /></button>
      <nav>
        <button aria-label="New chat" aria-current="page"><SquarePen size={17} /></button>
        <button aria-label="Explore">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 5.2a4.2 4.2 0 0 1 7-2A4.3 4.3 0 0 1 17 8a4.2 4.2 0 0 1-2 7A4.2 4.2 0 0 1 8 17a4.3 4.3 0 0 1-5-5A4.2 4.2 0 0 1 5 5.2ZM6 10q1-1.5 2.3-.7M11 8.5q1-1.5 2.5-.6" />
          </svg>
        </button>
        <button aria-label="Library">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M7 4q.4-1.8 2.4-1.5l5.6.6q2 .2 1.8 2.3l-.6 7q-.1 1.4-2.2 2M5 6.3l4.4-.3q1 0 1.8.8l1.6 1.5q.7.7.7 1.7l.3 5q.1 2-2 2.2l-6 .4q-2 0-2.1-2l-.5-7q-.1-2.1 1.8-2.3ZM9.5 6l.2 2.4q.1 1.6 1.6 1.5l2-.1"/>
          </svg>
        </button>
        <button aria-label="Apps">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M14.3 16.3C9 19.5 2.5 16 2.5 10a7.5 7.5 0 0 1 15 0c0 3.8-3.7 4-5 2M6.5 9l1.4 1.4M9 6.5l1.4 1.4M7 11.5 11.5 7l1 1a3.2 3.2 0 0 1-4.5 4.5Z"/>
          </svg>
        </button>
        <button aria-label="More">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            {[6, 14].map(x => [6, 14].map(y =>
              <circle key={x + '-' + y} cx={x} cy={y} r="2.8" />
            ))}
          </svg>
        </button>
      </nav>
      <button className="utility" aria-label="Usage">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path opacity=".25" d="M3.5 5A11 11 0 0 1 20.5 5M23 10a11 11 0 0 1-1 7" />
          <path d="M3.5 5A11 11 0 0 1 16 1.8M1.2 10A11 11 0 0 0 22 17" />
          <rect x="8.4" y="8.4" width="7.2" height="7.2" rx="1.5" transform="rotate(45 12 12)" stroke="none" fill="currentColor" opacity=".45"/>
        </svg>
      </button>
      <button aria-label="Profile"><span className="avatar">UV</span></button>
    </aside>
  )
}
