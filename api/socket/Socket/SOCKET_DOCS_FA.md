# 📡 مستندات کامل وب‌سوکت پروژه (Socket.IO Documentation)

این سند راهنمای کامل نحوه کارکرد، اتصال و تمامی رویدادها (Events) سیستم سوکت پروژه چت به زبان فارسی می‌باشد. این معماری به صورت کاملاً حرفه‌ای، ماژولار و بهینه برای پشتیبانی از چند دستگاه همزمان (Multi-device) و هماهنگ با پایگاه‌داده MongoDB پیاده‌سازی شده است.

---

## 🗂 ساختار ماژولار سوکت

تمامی کدهای مربوط به سوکت در پوشه `Socket/` سازمان‌دهی شده‌اند:

```
Socket/
├── socket.js             # پیکربندی سرور سوکت، CORS، متصل‌کردن هندلرها و توابع خروجی
├── socketAuth.js         # میدل‌ور احراز هویت با توکن JWT در مرحله Handshake
├── socketState.js        # مدیریت وضعیت و ردیابی کاربران آنلاین (پشتیبانی از چندین تب/دستگاه)
├── SOCKET_DOCS_FA.md     # همین فایل راهنما
└── handlers/
    ├── presenceHandler.js # رویدادهای آنلاین/آفلاین بودن کاربران و LastSeen
    ├── chatHandler.js     # عضویت در روم‌های چت (چک کردن عضویت کاربر در دیتابیس)
    ├── typingHandler.js   # رویدادهای در حال تایپ (Typing...) به صورت مجزا برای هر چت
    └── messageHandler.js  # ارسال، ویرایش، حذف و تیک سین (Seen) پیام‌ها به همراه ذخیره در دیتابیس
```

---

## 🔐 ۱. نحوه اتصال کلاینت و احراز هویت (Authentication)

برای اتصال به سوکت، کلاینت **حتماً** باید توکن JWT معتبر ارسال کند. توکن می‌تواند از طریق آبجکت `auth` یا هدر `Authorization` ارسال شود.

### نمونه کد اتصال در فرانت‌اند (JavaScript / React / React Native):

```javascript
import { io } from "socket.io-client";

const token = "YOUR_JWT_TOKEN"; // توکنی که در زمان لاگین دریافت کردید

const socket = io("http://localhost:5001", {
  auth: {
    token: token, // یا "Bearer " + token
  },
  transports: ["websocket", "polling"],
});

// زمانی که با موفقیت متصل شدید
socket.on("connect", () => {
  console.log("با موفقیت به سوکت متصل شدیم. Socket ID:", socket.id);
});

// در صورت بروز خطای احراز هویت (مثلا توکن منقضی شده)
socket.on("connect_error", (err) => {
  console.error("خطا در اتصال به سوکت:", err.message);
});
```

> **نکته امنیتی مهم:** در صورت نامعتبر بودن توکن یا موجود نبودن کاربر در دیتابیس، سوکت به‌طور خودکار اتصال را رد می‌کند (`Authentication error`).
> 
> **اتصال به روم اختصاصی:** بلافاصله پس از اتصال موفق، کلاینت به‌طور خودکار عضو یک روم شخصی به آدرس `user:{userId}` می‌شود. این روم برای دریافت اعلان‌ها (Notifications) و رویدادهای مختص کاربر کاربرد دارد.

---

## 🟢 ۲. وضعیت آنلاین/آفلاین بودن (Presence & Online Status)

این بخش به کاربر امکان می‌دهد وضعیت آنلاین بودن دیگران را رصد کند. همچنین در صورتی که کاربر چند تب مرورگر یا گوشی و لپ‌تاپ را همزمان باز کند، تا زمان بسته شدن آخرین اتصال به عنوان آنلاین در نظر گرفته می‌شود.

### الف) شنونده تغییر وضعیت کاربران (`user_status_changed`)
هر زمان کاربری آنلاین یا آفلاین شود، این رویداد از سمت سرور برای همه ارسال می‌شود.

* **سمت سرور به کلاینت (Server -> Client):**
```javascript
socket.on("user_status_changed", (data) => {
  console.log(data);
  // خروجی در زمان آنلاین شدن:
  // { userId: "65e...", status: "online", username: "alireza" }

  // خروجی در زمان آفلاین شدن:
  // { userId: "65e...", status: "offline", lastSeen: "2026-09-09T10:00:00.000Z" }
});
```

### ب) بررسی وضعیت آنلاین چند کاربر خاص (`check_user_status`)
وقتی می‌خواهید وضعیت لیست مخاطبین یا اعضای یک گروه را بررسی کنید:

* **ارسال از کلاینت به سرور (Client -> Server):**
```javascript
// می‌توانید یک آرایه از userIdها یا یک userId تنها ارسال کنید:
socket.emit("check_user_status", ["65e...", "65f..."], (response) => {
  if (response.success) {
    console.log("وضعیت کاربران:", response.data);
    // خروجی:
    // { "65e...": true, "65f...": false }
  }
});
```

### ج) دریافت تمام کاربران آنلاین در این لحظه (`get_online_users`)
* **ارسال از کلاینت به سرور (Client -> Server):**
```javascript
socket.emit("get_online_users", (response) => {
  if (response.success) {
    console.log("آیدی کاربران آنلاین:", response.data);
    // خروجی: ["65e...", "65a..."]
  }
});
```

---

## 🚪 ۳. مدیریت روم‌های چت (Room Management)

برای دریافت پیام‌های زنده یک چت، کلاینت باید ابتدا وارد روم اختصاصی آن چت (`chat:{chatId}`) شود. سرور قبل از اجازه ورود، بررسی می‌کند که آیا کاربر واقعاً عضو آن چت هست یا خیر.

### الف) ورود به یک روم چت (`join_chat`)
وقتی کاربر صفحه یک چت را باز می‌کند:

```javascript
socket.emit("join_chat", { chatId: "65f123456789abcdef" }, (response) => {
  if (response.success) {
    console.log("با موفقیت وارد روم چت شدید:", response.chatId);
  } else {
    console.error("خطا:", response.message);
  }
});
```

### ب) خروج از یک روم چت (`leave_chat`)
وقتی کاربر صفحه چت را می‌بندد یا عقب می‌زند:

```javascript
socket.emit("leave_chat", { chatId: "65f123456789abcdef" }, (response) => {
  if (response.success) {
    console.log("از روم چت خارج شدید");
  }
});
```

### ج) ورود دسته‌جمعی به تمام چت‌های کاربر هنگام لود برنامه (`join_user_chats`)
در زمان اجرای اولیه برنامه، می‌توانید تمام چت‌های کاربر را به سرور بدهید تا یکباره وارد روم‌های معتبر شود:

```javascript
const myChatIds = ["65f1...", "65f2...", "65f3..."];

socket.emit("join_user_chats", myChatIds, (response) => {
  console.log("تعداد چت‌های ملحق شده:", response.joinedCount);
});
```

---

## 💬 ۴. ارسال و دریافت پیام‌ها (Messaging)

پیام‌رسانی به صورت دوطرفه و Real-time با ذخیره‌سازی خودکار در دیتابیس MongoDB پیاده‌سازی شده است.

### الف) ارسال پیام جدید (`send_message`)
برای ارسال پیام متنی، ریپلای و یا پیام حاوی فایل/مدیا:

* **ارسال از کلاینت به سرور:**
```javascript
const messageData = {
  chatId: "65f123456789abcdef",
  content: "سلام، وقت بخیر!", // متن پیام
  replyId: null,                 // اختیاری: آیدی پیامی که ریپلای می‌شود
  mediaIds: [],                  // اختیاری: آرایه‌ای از آیدی مدیاهای آپلود شده
};

socket.emit("send_message", messageData, (response) => {
  if (response.success) {
    console.log("پیام با موفقیت ثبت و ارسال شد:", response.data);
  } else {
    console.error("خطا در ارسال پیام:", response.message);
  }
});
```

### ب) شنونده دریافت پیام جدید در چت فعال (`new_message`)
تمامی افرادی که در روم این چت حضور دارند پیام را بلافاصله دریافت می‌کنند:

```javascript
socket.on("new_message", (message) => {
  console.log("پیام جدید دریافت شد:", message);
  /* فرمت شیء message:
  {
    _id: "65fa...",
    chatId: "65f1...",
    content: "سلام، وقت بخیر!",
    senderId: {
      _id: "65e...",
      username: "alireza",
      fullName: "علیرضا",
      profilePics: [...]
    },
    mediaIds: [...],
    replyId: { ... },
    seenUserIds: ["65e..."],
    createdAt: "2026-09-09T10:15:00.000Z"
  }
  */
});
```

### ج) شنونده اعلان پیام جدید برای افرادی که داخل آن چت نیستند (`chat_notification`)
اگر پیامی در یک چت ارسال شود، اعضایی که در آن لحظه صفحه آن چت را باز نکرده‌اند، روی سوکت شخصی‌شان (`user:{userId}`) این اعلان را دریافت می‌کنند (برای نمایش Badge عدد پیام‌های خوانده نشده یا پاپ‌آپ نوتیفیکیشن):

```javascript
socket.on("chat_notification", ({ chatId, message }) => {
  console.log(`یک پیام جدید در چت ${chatId} دارید:`, message.content);
});
```

---

### د) ویرایش پیام (`edit_message`)
فقط فرستنده پیام اجازه ویرایش دارد.

* **ارسال ویرایش از کلاینت:**
```javascript
socket.emit(
  "edit_message",
  {
    messageId: "65fa...",
    content: "سلام، متن ویرایش شده است.",
  },
  (response) => {
    if (response.success) {
      console.log("پیام ویرایش شد:", response.data);
    }
  }
);
```

* **شنونده پیام ویرایش شده در روم چت (`message_updated`):**
```javascript
socket.on("message_updated", (updatedMessage) => {
  console.log("پیام ویرایش گردید:", updatedMessage);
  // پیام موجود در UI را با این آبجکت آپدیت کنید
});
```

---

### ه) حذف پیام (`delete_message`)
فرستنده پیام، ادمین چت یا مالک (Owner) چت حق حذف دارند. فایل‌های فیزیکی مدیا نیز از پوشه `Public` به صورت خودکار حذف می‌شوند.

* **ارسال حذف از کلاینت:**
```javascript
socket.emit("delete_message", { messageId: "65fa..." }, (response) => {
  if (response.success) {
    console.log("پیام با موفقیت حذف شد");
  }
});
```

* **شنونده پیام حذف شده در روم چت (`message_deleted`):**
```javascript
socket.on("message_deleted", ({ messageId, chatId }) => {
  console.log(`پیام ${messageId} از چت ${chatId} پاک شد.`);
  // پیام مربوطه را از UI حذف کنید
});
```

---

### و) وضعیت خوانده شدن / تیک سین (`mark_as_seen`)
هنگامی که کاربر پیام‌های چت را مشاهده می‌کند:

* **ارسال از کلاینت به سرور:**
```javascript
socket.emit(
  "mark_as_seen",
  {
    chatId: "65f123456789abcdef",
    messageIds: ["65fa...", "65fb..."], // اگر خالی بگذارید، تمام پیام‌های نخوانده سین می‌شوند
  },
  (response) => {
    console.log("تعداد پیام‌های سین شده:", response.seenCount);
  }
);
```

* **شنونده سین شدن پیام‌ها برای سایر افراد چت (`messages_seen`):**
```javascript
socket.on("messages_seen", ({ chatId, userId, messageIds }) => {
  console.log(`کاربر ${userId} پیام‌های زیر را در چت ${chatId} خواند:`, messageIds);
  // تیک دوم پیام‌های ارسالی خودتان را سبز/دو تیک کنید
});
```

---

## ✍️ ۵. وضعیت در حال نوشتن (Typing Indicators)

### الف) شروع تایپ (`typing_start`)
هنگامی که کاربر شروع به تایپ داخل باکس متن می‌کند:

```javascript
socket.emit("typing_start", { chatId: "65f123456789abcdef" });
```

* **شنونده برای سایر اعضای چت (`user_typing`):**
```javascript
socket.on("user_typing", ({ chatId, userId, username, fullName }) => {
  console.log(`${fullName || username} در حال نوشتن است...`);
});
```

### ب) پایان تایپ (`typing_stop`)
هنگامی که کاربر پیام را ارسال می‌کند یا تایپ را متوقف می‌کند:

```javascript
socket.emit("typing_stop", { chatId: "65f123456789abcdef" });
```

* **شنونده برای سایر اعضای چت (`user_stop_typing`):**
```javascript
socket.on("user_stop_typing", ({ chatId, userId }) => {
  console.log(`کاربر ${userId} نوشتن را متوقف کرد.`);
});
```

---

## 🔄 ۶. یکپارچگی با کنترلرهای REST API

اگر کاربری پیامی را از طریق روت HTTP معمولی (`POST /api/message`)، حذف با (`DELETE /api/message/:id`) یا ویرایش با (`PATCH /api/message/:id`) ارسال کند، کنترلرها مستقیماً رویداد مربوطه را به سوکت ارسال می‌کنند (`emitToChat`). بنابراین تمامی کلاینت‌های متصل به سوکت حتی در تعاملات REST نیز بلادرنگ به‌روز می‌شوند.

همچنین در هر جای دیگری از بک‌اند بخواهید مستقیماً پیامی بفرستید، می‌توانید از هلپرهای سوکت استفاده کنید:

```javascript
import { emitToChat, emitToUser, getIO } from "./Socket/socket.js";

// ارسال رویداد دلخواه به تمام اعضای یک چت:
emitToChat(chatId, "custom_event", { some: "data" });

// ارسال رویداد به یک کاربر مشخص در تمام دستگاه‌هایش:
emitToUser(userId, "new_notification", { title: "خوش آمدید" });
```

---

## 📋 جدول خلاصه رویدادها (Cheatsheet)

| نام Event | مبدا | مقصد | دیتا یا پارامتر | کاربرد |
| :--- | :--- | :--- | :--- | :--- |
| `user_status_changed` | سرور | همه | `{ userId, status, lastSeen? }` | تغییر وضعیت آنلاین/آفلاین کاربر |
| `check_user_status` | کلاینت | سرور | `targetUserIds` (آرایه یا استرینگ) | بررسی وضعیت آنلاین کاربران مشخص |
| `get_online_users` | کلاینت | سرور | بدون ورودی (دارای کال‌بک) | دریافت لیست کلیه آیدی‌های آنلاین |
| `join_chat` | کلاینت | سرور | `{ chatId }` | عضویت در روم سوکت چت |
| `leave_chat` | کلاینت | سرور | `{ chatId }` | خروج از روم سوکت چت |
| `join_user_chats` | کلاینت | سرور | `[chatId1, chatId2, ...]` | عضویت گروهی در چت‌های کاربر |
| `send_message` | کلاینت | سرور | `{ chatId, content, replyId, mediaIds }` | ارسال پیام جدید |
| `new_message` | سرور | روم چت | آبجکت کامل پیام ارسال شده | دریافت پیام جدید در چت |
| `chat_notification`| سرور | کاربر | `{ chatId, message }` | دریافت اعلان پیام برای بیرون چت |
| `edit_message` | کلاینت | سرور | `{ messageId, content }` | درخواست ویرایش پیام |
| `message_updated` | سرور | روم چت | آبجکت پیام ویرایش شده | مطلع شدن افراد چت از ویرایش |
| `delete_message` | کلاینت | سرور | `{ messageId }` | درخواست حذف پیام |
| `message_deleted` | سرور | روم چت | `{ messageId, chatId }` | مطلع شدن افراد چت از حذف |
| `mark_as_seen` | کلاینت | سرور | `{ chatId, messageIds }` | ثبت خوانده شدن پیام‌ها |
| `messages_seen` | سرور | روم چت | `{ chatId, userId, messageIds }` | نمایش تیک دوگانه (خوانده شد) |
| `typing_start` | کلاینت | سرور | `{ chatId }` | شروع نوشتن پیام |
| `user_typing` | سرور | روم چت | `{ chatId, userId, username, fullName }` | نمایش وضعیت Typing... |
| `typing_stop` | کلاینت | سرور | `{ chatId }` | توقف نوشتن |
| `user_stop_typing` | سرور | روم چت | `{ chatId, userId }` | برداشتن وضعیت Typing... |
