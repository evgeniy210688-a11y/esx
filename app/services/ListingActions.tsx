'use client';

import { useRef, useState } from 'react';
import { serviceProfilePath } from '@/lib/service-profile-path';
import type { InterfaceLanguage } from './serviceLabels';
import styles from './ListingActions.module.css';

const labels: Record<InterfaceLanguage, string> = {
  "ru": "Я владелец этой компании|Это мой профиль|Исправить информацию|Запросить удаление|Опишите запрос для администрации ESX|Отправить|Закрыть|Заявка отправлена на проверку|Не удалось отправить. Попробуйте позже.",
  "en": "I own this business|This is my profile|Suggest a correction|Request removal|Describe your request to ESX|Send|Close|Request sent for review|Could not send. Try again later.",
  "ko": "이 업체의 소유자입니다|제 프로필입니다|정보 수정 요청|삭제 요청|ESX 운영팀에 요청 내용을 알려 주세요|보내기|닫기|검토 요청을 보냈습니다|전송하지 못했습니다. 나중에 다시 시도해 주세요.",
  "zh": "我是这家公司的所有者|这是我的个人资料|更正信息|申请删除|请向 ESX 管理员说明您的请求|发送|关闭|已提交审核|发送失败，请稍后重试。",
  "uz": "Men kompaniya egasiman|Bu mening profilim|Ma’lumotni tuzatish|O‘chirishni so‘rash|ESX ma’muriyatiga so‘rovingizni yozing|Yuborish|Yopish|So‘rov tekshiruvga yuborildi|Yuborilmadi. Keyinroq urinib ko‘ring.",
  "tr": "Bu şirketin sahibiyim|Bu benim profilim|Bilgileri düzelt|Kaldırma talep et|Talebinizi ESX yönetimine açıklayın|Gönder|Kapat|Talebiniz incelemeye gönderildi|Gönderilemedi. Daha sonra tekrar deneyin.",
  "vi": "Tôi là chủ doanh nghiệp này|Đây là hồ sơ của tôi|Sửa thông tin|Yêu cầu xóa|Mô tả yêu cầu của bạn cho quản trị viên ESX|Gửi|Đóng|Đã gửi yêu cầu xét duyệt|Không gửi được. Vui lòng thử lại sau.",
  "kk": "Мен осы компанияның иесімін|Бұл менің профилім|Ақпаратты түзету|Жоюды сұрау|ESX әкімшілігіне өтінішіңізді жазыңыз|Жіберу|Жабу|Өтініш тексеруге жіберілді|Жіберілмеді. Кейінірек қайталап көріңіз.",
  "km": "ខ្ញុំជាម្ចាស់ក្រុមហ៊ុននេះ|នេះជាប្រវត្តិរូបរបស់ខ្ញុំ|កែព័ត៌មាន|ស្នើសុំលុប|សូមពណ៌នាសំណើរបស់អ្នកទៅកាន់ក្រុមការងារ ESX|ផ្ញើ|បិទ|បានផ្ញើសំណើសម្រាប់ពិនិត្យ|មិនអាចផ្ញើបានទេ។ សូមព្យាយាមម្ដងទៀត។"
};

type Props = {
  listing: { id: string; name: string };
  personal: boolean;
  language: InterfaceLanguage;
};

export default function ListingActions({ listing, personal, language }: Props) {
  const t = labels[language].split('|');
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef('');
  const [action, setAction] = useState(0);
  const [status, setStatus] = useState<'idle'|'sending'|'sent'|'error'>('idle');
  const busy = status === 'sending';

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || status === 'sent') return;
    const form = new FormData(event.currentTarget);
    const reason = labels.ru.split('|')[action];
    const url = new URL(serviceProfilePath(listing.id), location.origin);
    setStatus('sending');
    try {
      request.current ||= crypto.randomUUID();
      const response = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: reason, email: form.get('email'), requestId: request.current,
          message: [reason, listing.name, url.href, listing.id, '', form.get('details')].join('\n'),
        }),
        signal: AbortSignal.timeout(20000),
      });
      setStatus(response.ok && (await response.json()).ok ? 'sent' : 'error');
    } catch { setStatus('error'); }
  }

  return <div className={styles.actions}>
    {[personal ? 1 : 0, 2, 3].map(index =>
      <button type="button" key={index} aria-haspopup="dialog" onClick={() => {
        setAction(index);
        setStatus('idle');
        request.current = '';
        dialog.current?.showModal();
      }}>{t[index]}</button>
    )}
    <dialog ref={dialog} className={styles.dialog} aria-label={t[action]}
      onCancel={event => { if (busy) event.preventDefault(); }}
      onClose={() => dialog.current?.querySelector('form')?.reset()}>
      <strong>{t[action]}</strong>
      <div>{listing.name}</div>
      {status === 'sent' ? <p role="status">{t[7]}</p> :
        <form onSubmit={submit} onChange={() => { request.current = ''; setStatus('idle'); }}>
          <label>Email<input type="email" name="email" autoComplete="email" required maxLength={254} disabled={busy} /></label>
          <label>{t[4]}<textarea name="details" rows={4} required maxLength={3500} disabled={busy} /></label>
          {status === 'error' && <div role="alert">{t[8]}</div>}
          <button type="submit" disabled={busy}>{busy ? '…' : t[5]}</button>
        </form>}
      <button type="button" disabled={busy} onClick={() => dialog.current?.close()}>{t[6]}</button>
    </dialog>
  </div>;
}
