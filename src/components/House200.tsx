import { scenes } from "./actions206";
import React, { useEffect, useRef, useState } from "react";
import { cast, portrait } from "./lives205";
import "../styles/lives205.css";
import { art203, world } from "./world203";
import { chime } from "./motion200";
import "../styles/play203.css";
import "../styles/house200.css";
import "../styles/rooms204.css";
const rooms = {
  sew: ["ห้องตัดเย็บ", "submit"],
  doll: ["ห้องตัวละคร", "vault/workspace"],
  library: ["ห้องสมุด", "library/codes"],
  garden: ["สวนผลงาน", "library/garden"],
  stickers: ["ตู้สติ๊กเกอร์", "sticker-box"],
  vault: ["ตู้ของฉัน", "vault"],
  mail: ["จดหมาย", "requests"],
  profile: ["ห้องของจูและพนักงาน", "ju"],
} as const;
type Room = keyof typeof rooms;
type Props = {
  minimize: () => void;
  bounds: DOMRect | null;
  go: (url: string, e?: React.MouseEvent) => void;
  visited: React.MutableRefObject<boolean>;
  night: boolean;
  toggle: () => void;
  calm: boolean;
  pause: () => void;
  account: () => void;
  notifications: () => void;
  basket: () => void;
  news: () => void;
  count: number;
  unread: number;
};
function getSound() {
  try {
    return localStorage.getItem("juju200-muted") !== "yes";
  } catch {
    return true;
  }
}
export default function House200(p: Props) {
  const canvas = useRef<HTMLCanvasElement>(null),
    menu = useRef<HTMLDialogElement>(null);
  const [progress, setProgress] = useState({ done: 0, total: 6 });
  const [state, status] = useState<"ready" | "loading" | "failed">("loading");
  const [attempt, retry] = useState(0),
    [sound, setSound] = useState(getSound);
  const [playing, play] = useState(p.visited.current);
  const [reduced, reduce] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const still = reduced || p.calm;
  const scene = useRef<ReturnType<typeof world> | null>(null);
  const [visit, setVisit] = useState<{ key: Room; arrived: boolean } | null>(
    null,
  );
  const [friend, setFriend] = useState<{
    id: number;
    tracking: boolean;
  } | null>(null);
  const worker = cast.find((row) => row[0] === friend?.id);
  const [pins, setPins] = useState(true);
  const [direct, setDirect] = useState(false);
  const settings = useRef({
    night: p.night,
    still,
    playing,
    pins: playing && pins,
  });
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => reduce(mq.matches);
    mq.addEventListener("change", change);
    return () => mq.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    settings.current = {
      night: p.night,
      still,
      playing,
      pins: playing && pins,
    };
    scene.current?.wake();
  }, [p.night, still, playing, pins]);
  useEffect(() => {
    let live = true;
    status("loading");
    setProgress({ done: 0, total: 6 });
    const fail = () => {
      if (live) {
        live = false;
        status("failed");
      }
    };
    const timer = setTimeout(fail, 25000);
    art203((done: number, total: number) => {
      if (live) setProgress({ done, total });
    })
      .then((images) => {
        if (!live) return;
        scene.current = world(
          canvas.current!,
          images,
          settings,
          false,
          (key: Room | null, arrived: boolean) =>
            setVisit(key ? { key, arrived } : null),
          setFriend,
        );
        status("ready");
      })
      .catch(fail)
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      live = false;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [attempt]);
  function start() {
    if (sound) chime();
    play(true);
    p.visited.current = true;
    scene.current?.recenter();
  }
  function replay() {
    scene.current?.dismiss();
    scene.current?.clearFriend();
    play(false);
    p.visited.current = false;
  }
  function mute() {
    try {
      localStorage.setItem("juju200-muted", sound ? "yes" : "no");
    } catch {}
    if (!sound) chime();
    setSound(!sound);
  }
  function link(key: Room) {
    if (state === "ready" && playing && !direct)
      return (
        <button
          key={key}
          className="route204"
          data-room={key}
          onClick={() => {
            menu.current?.close();
            scene.current?.visitRoom(key);
          }}
        >
          <img src={"/juju204/" + key + ".webp"} alt="" />
          {rooms[key][0]}
        </button>
      );
    const [label, path] = rooms[key],
      url = "#/" + path;
    return (
      <a key={key} href={url} onClick={(e) => p.go(url, e)}>
        {label}
      </a>
    );
  }
  const show = () => menu.current?.showModal();
  const act = (fn: () => void) => () => {
    menu.current?.close();
    fn();
  };
  const rect = p.bounds;
  const openingStyle =
    rect && !still
      ? ({
          "--j204-from":
            "inset(" +
            [
              rect.top,
              innerWidth - rect.right,
              innerHeight - rect.bottom,
              rect.left,
            ]
              .map((v) => Math.max(0, v) + "px")
              .join(" ") +
            " round 26px)",
        } as React.CSSProperties)
      : undefined;
  const percent = progress.total
    ? Math.floor((100 * progress.done) / progress.total)
    : 0;
  return (
    <div
      className="j200"
      style={openingStyle}
      data-expand={!!openingStyle}
      data-night={p.night}
    >
      <button
        className="exit201"
        aria-label="ออกจากบ้าน กลับหน้าเว็บ"
        onClick={p.minimize}
      >
        <svg viewBox="0 0 58 52" aria-hidden="true">
          <path
            d="M20 26H3m8-8-8 8 8 8"
            fill="none"
            stroke="#834126"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M25 47V18a14 14 0 0 1 28 0v29Z"
            fill="#ed959a"
            stroke="#a55637"
            strokeWidth="3"
          />
          <path d="M32 9v35m7-38v38m7-35v35" stroke="#ffc5a8" strokeWidth="2" />
          <circle cx="47" cy="29" r="3" fill="#ffdf65" stroke="#ad5c1b" />
        </svg>
        <span>
          ออกจากบ้าน<small>กลับหน้าเว็บ</small>
        </span>
      </button>
      <div className="j200-space">
        <canvas
          ref={canvas}
          className="world203"
          aria-label="แตะพื้นเพื่อเดิน ลากเพื่อสำรวจ กางสองนิ้วเพื่อซูม"
          tabIndex={playing ? 0 : -1}
        />
        {state === "ready" && (
          <div className="pad203">
            <button
              aria-label={p.night ? "เปิดกลางวัน" : "เปิดกลางคืน"}
              onClick={p.toggle}
            >
              {p.night ? "☾" : "☀"}
            </button>
            <button aria-label="เมนูทั้งหมดและบัญชี" onClick={show}>
              ห้องทั้ง 8
            </button>
          </div>
        )}
        {state === "ready" &&
          (playing ? (
            <>
              <button
                className="follow203"
                aria-label="กลับมาหาจู"
                onClick={() => scene.current?.recenter()}
              >
                ◎
              </button>
              <button
                className="pins204"
                aria-label="แสดงดาวทางเข้าห้อง"
                aria-pressed={pins}
                onClick={() => setPins(!pins)}
              >
                ✦
              </button>
              {visit && (
                <section className="visit204">
                  <img src={"/juju204/" + visit.key + ".webp"} alt="" />
                  <div role="status">
                    <small>{visit.arrived ? "ถึงแล้ว" : "กำลังเดินไป"}</small>
                    <strong>{rooms[visit.key][0]}</strong>
                  </div>
                  {visit.arrived && (
                    <a
                      href={"#/" + rooms[visit.key][1]}
                      onClick={(e) => p.go("#/" + rooms[visit.key][1], e)}
                    >
                      เข้าห้อง
                    </a>
                  )}
                  <button
                    aria-label="ยกเลิกการเลือกห้อง"
                    onClick={() => scene.current?.dismiss()}
                  >
                    ×
                  </button>
                </section>
              )}
              {friend && worker && !visit && (
                <div className="life205">
                  <span role="status">
                    {worker[1]} · {worker[p.night ? 3 : 2]}
                  </span>
                  <button
                    aria-pressed={friend.tracking}
                    onClick={() => scene.current?.toggleFollow()}
                  >
                    <i aria-hidden="true" style={portrait(friend.id)} />
                    <svg
                      width="21"
                      height="21"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <circle cx="4" cy="10" r="2.4" />
                      <circle cx="9" cy="5" r="2.5" />
                      <circle cx="15" cy="5" r="2.5" />
                      <circle cx="20" cy="10" r="2.4" />
                      <path d="M5 18Q12 3 19 18Q20 23 12 21Q4 23 5 18" />
                    </svg>
                    {friend.tracking ? "หยุดตาม" : "ติดตาม"}
                  </button>
                </div>
              )}
              {!visit && !friend && (
                <div className="tip203">แตะจู · ลูบหัวแพะ · แตะดาวไปห้อง</div>
              )}
            </>
          ) : (
            <section className="title203">
              <img alt="immajuju" src="/juju200/ui/logo.webp" />
              <button onClick={start}>แตะเพื่อเริ่ม</button>
              <button
                aria-label="เสียงกล่องดนตรี"
                aria-pressed={sound}
                onClick={mute}
              >
                {sound ? "ปิดเสียง" : "เปิดเสียง"}
              </button>
            </section>
          ))}
        {state !== "ready" && (
          <section
            className="j203-load"
            data-still={still || state === "failed"}
            aria-label="เปิดบ้านจู"
          >
            <div className="j203-paper">
              <img
                className="j203-logo"
                src="/juju200/ui/logo.webp"
                alt="immajuju"
              />
              <div className="j203-trail" aria-hidden="true">
                <div className="j203-runner" style={{ left: percent + "%" }}>
                  <svg viewBox="0 0 250 75" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="jujuSatin">
                        <stop stopColor="#ffc8cb" />
                        <stop offset=".5" stopColor="#e4838c" />
                        <stop offset="1" stopColor="#ffd4c7" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M3 60 C70 6 92 92 161 38 Q218 -5 245 13"
                      fill="none"
                      stroke="url(#jujuSatin)"
                      strokeWidth="10"
                    />
                    <path
                      d="M3 60 C70 6 92 92 161 38 Q218 -5 245 13"
                      fill="none"
                      stroke="#fff5df"
                      strokeWidth="1.5"
                    />
                  </svg>
                  <img src="/juju200/cast/goat-run1.webp" alt="" />
                  <img src="/juju200/cast/goat-run2.webp" alt="" />
                </div>
              </div>
              <div
                className="j203-track"
                role="progressbar"
                aria-label="ภาพที่โหลดเสร็จ"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
              >
                <span style={{ width: percent + "%" }} />
              </div>
              {state === "loading" ? (
                <p>
                  กำลังเปิดบ้านจู… <b>{percent}%</b>
                </p>
              ) : (
                <p role="alert">
                  โหลดภาพไม่ครบ{" "}
                  <button onClick={() => retry(attempt + 1)}>ลองอีกครั้ง</button>
                </p>
              )}
              <button onClick={show}>เลือกห้องได้เลย</button>
            </div>
          </section>
        )}
      </div>
      <dialog
        className="j200-card"
        ref={menu}
        aria-label="เมนูบ้านจู"
        onClick={(e) => {
          if (e.target === menu.current) menu.current.close();
        }}
      >
        <section>
          <button
            className="j200-close"
            onClick={act(() => {})}
            aria-label="ปิด"
          >
            ×
          </button>
          <h2>บ้านของจู</h2>
          {playing && state === "ready" && (
            <label className="direct204">
              <input
                type="checkbox"
                checked={direct}
                onChange={(e) => setDirect(e.target.checked)}
              />
              เข้าห้องทันทีโดยไม่ต้องเดิน
            </label>
          )}
          <button onClick={act(p.minimize)}>← ออกจากบ้าน · กลับหน้าเว็บ</button>
          <div>{(Object.keys(rooms) as Room[]).map((k) => link(k))}</div>
          {playing && state === "ready" && (
            <details className="friends205">
              <summary>ตามหาเพื่อนทั้ง 11 ตัว</summary>
              {cast.map(([id, name]) => (
                <button
                  key={id}
                  data-friend={id}
                  onClick={act(() => scene.current?.react(id, true))}
                >
                  <i style={portrait(id)} />
                  {name}
                </button>
              ))}
            </details>
          )}
          {playing && state === "ready" && (
            <details className="friends205 scenes206">
              <summary>เล่นกับบ้านจิ๋ว</summary>
              {scenes.map(([id, label]) => (
                <button
                  key={id}
                  data-scene={id}
                  onClick={act(() => scene.current?.playScene(id))}
                >
                  {label}
                </button>
              ))}
            </details>
          )}
          <div>
            <button onClick={act(p.account)}>บัญชีของฉัน</button>
            <button onClick={act(p.notifications)}>แจ้งเตือน ({p.unread})</button>
            <button onClick={act(p.basket)}>ตะกร้า ({p.count})</button>
            <button onClick={act(p.news)}>ข่าวบ้านจู</button>
            <a href="#/guide">คู่มือ</a>
            <a href="#/doctor">ตรวจโค้ด</a>
            <a href="#/contact">ติดต่อจู</a>
            <button onClick={p.pause}>
              {p.calm ? "เปิดการเคลื่อนไหว" : "พักการเคลื่อนไหว"}
            </button>
            <button onClick={mute}>{sound ? "ปิดเสียง" : "เปิดเสียง"}</button>
            <button onClick={act(replay)}>ดูหน้าเริ่มอีกครั้ง</button>
          </div>
        </section>
      </dialog>
    </div>
  );
}
