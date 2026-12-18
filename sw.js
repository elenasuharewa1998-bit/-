<script>
const VAPID_PUBLIC_KEY = 'BFl7FhLPnCxNKxH3l4F_-VutT2VSVWrnZBeO5JM08DBs4eXe0Of8zSITlcjEOmpFIIXmXG-wJ5CzPU9VsNy4FZA';
const SUPABASE_URL = 'https://fpjavybqdchdysadnmbk.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_cj3dnGLiYOW92LSZs77VUQ_P8R-plwl';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}

async function enablePushNotifications() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    alert('На этом устройстве Web Push не поддерживается. Открой сайт с ярлыка на экране Домой iPhone.');
    return;
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    alert('Нет разрешения на уведомления.');
    return;
  }

  const reg = await navigator.serviceWorker.register('./sw.js');
  await navigator.serviceWorker.ready;

  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });
  }

  const json = sub.toJSON();
  const res = await fetch(`${SUPABASE_URL}/rest/v1/push_subscriptions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'Prefer': 'resolution=merge-duplicates'
    },
    body: JSON.stringify({
      endpoint: json.endpoint,
      p256dh: json.keys.p256dh,
      auth: json.keys.auth
    })
  });

  if (res.ok) {
    alert('Фоновые уведомления подключены!');
  } else {
    alert('Не удалось сохранить подписку в Supabase.');
  }
}
</script>
