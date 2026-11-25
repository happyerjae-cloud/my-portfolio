/* Supabase 연결 정보 (index.html · note.html 공용)
   공개용(publishable) 키입니다. secret 키는 절대 넣지 마세요. */
const SUPABASE_URL = 'https://bokfhaqclubksjwarrfo.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_oCOsJOjJg3nJfBp2MaptoQ_qyBm4JNU';

/* notes 테이블 읽기. params 예: { select:'title', id:'eq.1' } */
async function fetchNotes(params){
  const query = new URLSearchParams({ is_published: 'eq.true', ...params });
  const res = await fetch(`${SUPABASE_URL}/rest/v1/notes?${query}`, { headers:{ apikey: PUBLISHABLE_KEY } });
  if(!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/* 이 브라우저에서 write.html로 로그인했는지 — 관리 버튼을 보여줄지만 정함 (실제 권한은 Supabase RLS가 막음) */
function hasLogin(){
  try{ return !!localStorage.getItem(`sb-${new URL(SUPABASE_URL).hostname.split('.')[0]}-auth-token`); }
  catch(e){ return false; }
}
