import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { NovelDetails, AgentQuery } from './novelData';
import { novels } from '../../shared/lib/supabase';
import { useNovelReaderAccount, readerMessage } from './useNovelReaderAccount';
import styles from './QueryManager.module.css';

interface QueryManagerProps {
  novel: NovelDetails;
  onUpdateNovel: (newNovel: NovelDetails) => void;
  onQueriesChange?: (defaultQuery: string, agentQueries: AgentQuery[]) => void;
}

type ScopePreset = 'PRO' | 'PRO+A0' | 'PRO+A0+A1' | 'FULL';

const SCOPE_LABELS: Record<ScopePreset, string> = {
  PRO: '프롤로그만 (5장면 · 권장 · 첫 투고)',
  'PRO+A0': '프롤로그 + 제0막',
  'PRO+A0+A1': '프롤로그 ~ 제1막',
  FULL: '전권 (68장면 · Full Request)',
};

const PROD_QUERY_URL = 'https://the-resonance-of-space.vercel.app/novel/quantum-vibration-novel?tab=queries';

function pickPresetSceneIds(adminData: any, preset: ScopePreset): string[] {
  const dbSceneSet = new Set<string>(Object.keys(adminData?.state?.scenes || {}));
  const ordered: Array<{ id: string; act: string }> = adminData?.index?.scenes || [];
  const inDb = ordered.filter((s) => dbSceneSet.has(s.id));
  if (preset === 'FULL') return inDb.map((s) => s.id);
  const allowedActs =
    preset === 'PRO'
      ? new Set(['PRO'])
      : preset === 'PRO+A0'
      ? new Set(['PRO', 'A0'])
      : new Set(['PRO', 'A0', 'A1']);
  return inDb.filter((s) => allowedActs.has(s.act)).map((s) => s.id);
}

function badgeClass(status?: string): string {
  switch (status) {
    case 'Sent':
      return `${styles.badge} ${styles.badgeSent}`;
    case 'Full Request':
      return `${styles.badge} ${styles.badgeFull}`;
    case 'Rejected':
      return `${styles.badge} ${styles.badgeRejected}`;
    default:
      return `${styles.badge} ${styles.badgeDraft}`;
  }
}

function selectStatusClass(status?: string): string {
  switch (status) {
    case 'Sent':
      return `${styles.statusSelect} ${styles.statusSelectSent}`;
    case 'Full Request':
      return `${styles.statusSelect} ${styles.statusSelectFull}`;
    case 'Rejected':
      return `${styles.statusSelect} ${styles.statusSelectRejected}`;
    default:
      return styles.statusSelect;
  }
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export const QueryManager: React.FC<QueryManagerProps> = ({
  novel,
  onUpdateNovel,
  onQueriesChange,
}) => {
  const account = useNovelReaderAccount();

  const [selectedId, setSelectedId] = useState<string>('DEFAULT');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentEmail, setNewAgentEmail] = useState('');
  const [newAgency, setNewAgency] = useState('');
  const [newTargetNotes, setNewTargetNotes] = useState('');

  const [localDefaultQuery, setLocalDefaultQuery] = useState(novel.defaultQuery || '');
  const [localAgentQuery, setLocalAgentQuery] = useState('');
  const [localAgentEmail, setLocalAgentEmail] = useState('');
  const [localAgentAgency, setLocalAgentAgency] = useState('');
  const [localAgentNotes, setLocalAgentNotes] = useState('');

  const [scopePreset, setScopePreset] = useState<ScopePreset>('PRO');
  const [durationDays, setDurationDays] = useState<number>(14);

  const [adminData, setAdminData] = useState<any>(null);
  const [adminStatus, setAdminStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [saving, setSaving] = useState(false);
  const [issuing, setIssuing] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err' | 'info'; text: string } | null>(null);
  const [lastIssued, setLastIssued] = useState<{ invite: any; agentId: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState('');

  const defaultQuery = novel.defaultQuery || '';
  const agentQueries = novel.agentQueries || [];
  const selectedAgent = agentQueries.find((a) => a.id === selectedId);

  const statusCounts = useMemo(() => {
    let sent = 0;
    let draft = 0;
    let full = 0;
    for (const a of agentQueries) {
      if (a.status === 'Sent') sent += 1;
      else if (a.status === 'Full Request') full += 1;
      else if (!a.status || a.status === 'Draft') draft += 1;
    }
    return { total: agentQueries.length, sent, draft, full };
  }, [agentQueries]);

  const hostedInvitesSupported = Boolean(adminData && Array.isArray(adminData.invites));
  const unreadySceneCount = useMemo(
    () => (hostedInvitesSupported ? (adminData?.index?.scenes || []).filter((s: any) => !s.ready).length : 0),
    [adminData, hostedInvitesSupported]
  );
  const selectedPresetSceneIds = useMemo(
    () => (hostedInvitesSupported ? pickPresetSceneIds(adminData, scopePreset) : []),
    [adminData, hostedInvitesSupported, scopePreset]
  );

  const handleSyncAllScenes = async () => {
    if (!hostedInvitesSupported || issuing) return;
    const totalScenes = (adminData?.index?.scenes || []).length || 68;
    setIssuing(true);
    try {
      let offset = 0;
      const limit = 13;
      let latestResp = adminData;
      while (true) {
        setFeedback({ kind: 'info', text: `실서버 DB에 최신 정본(${totalScenes}장면)을 동기화 중… (${Math.min(offset + limit, totalScenes)} / ${totalScenes})` });
        const r = await fetch('/api/novel-reader', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + account.token, 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'sync-bundled-packet', offset, limit, label: 'REV115-SYNC' }),
          cache: 'no-store',
        });
        const val = await r.json();
        if (!r.ok) throw new Error(readerMessage(val?.error) + ` (${val?.error || r.status})`);
        latestResp = val;
        if (val.syncProgress?.done) break;
        offset = val.syncProgress?.processed || (offset + limit);
      }
      setAdminData(latestResp);
      setFeedback({ kind: 'ok', text: `전권 ${totalScenes}장면 최신 정본 DB 동기화를 완료했습니다.` });
    } catch (e: any) {
      setFeedback({ kind: 'err', text: e?.message || 'DB 동기화에 실패했습니다.' });
    } finally {
      setIssuing(false);
    }
  };

  useEffect(() => {
    if (!account.ready || !account.token) return;
    let active = true;
    setAdminStatus('loading');
    fetch('/api/novel-reader?admin=1', {
      headers: { Authorization: 'Bearer ' + account.token },
      cache: 'no-store',
    })
      .then(async (r) => {
        const val = await r.json();
        if (!r.ok) throw new Error(val?.error || 'READER_UNAVAILABLE');
        if (active) {
          setAdminData(val);
          setAdminStatus('ready');
        }
      })
      .catch(() => {
        if (active) setAdminStatus('error');
      });
    return () => {
      active = false;
    };
  }, [account.ready, account.token, account.epoch]);

  useEffect(() => {
    if (selectedId === 'DEFAULT') {
      setLocalDefaultQuery(novel.defaultQuery || '');
    } else if (selectedAgent) {
      const initialText =
        selectedAgent.fullQueryOverride ||
        (selectedAgent.customIntro
          ? `${selectedAgent.customIntro}\n\n${novel.defaultQuery || ''}`
          : novel.defaultQuery || '');
      setLocalAgentQuery(initialText);
      setLocalAgentEmail(selectedAgent.email || '');
      setLocalAgentAgency(selectedAgent.agency || '');
      setLocalAgentNotes(selectedAgent.targetNotes || '');
    }
  }, [selectedId, novel.defaultQuery, selectedAgent?.id]);

  const applyQueriesState = (nextDefault: string, nextAgents: AgentQuery[]) => {
    if (onQueriesChange) {
      onQueriesChange(nextDefault, nextAgents);
    } else {
      onUpdateNovel({
        ...novel,
        defaultQuery: nextDefault,
        agentQueries: nextAgents,
        updatedAt: new Date().toISOString().split('T')[0],
      });
    }
  };

  const persistQueries = async (nextDefault: string, nextAgents: AgentQuery[], okMessage?: string) => {
    setSaving(true);
    setFeedback(null);
    const { error } = await novels.saveQueryData(novel.slug, nextDefault, nextAgents);
    setSaving(false);
    if (error) {
      setFeedback({
        kind: 'err',
        text: `저장에 실패했습니다: ${error.message || error.code || 'UNKNOWN_ERROR'}`,
      });
      return false;
    }
    applyQueriesState(nextDefault, nextAgents);
    if (okMessage) setFeedback({ kind: 'ok', text: okMessage });
    return true;
  };

  const handleUpdateDefaultQuery = async () => {
    await persistQueries(localDefaultQuery, agentQueries, '공통 쿼리 템플릿이 저장되었습니다.');
  };

  const handleSaveAgentQuery = async () => {
    if (!selectedAgent) return;
    const updatedAgent: AgentQuery = {
      ...selectedAgent,
      email: localAgentEmail.trim(),
      agency: localAgentAgency.trim(),
      targetNotes: localAgentNotes.trim(),
      fullQueryOverride: localAgentQuery,
      isOverride: true,
    };
    const nextAgents = agentQueries.map((q) => (q.id === updatedAgent.id ? updatedAgent : q));
    await persistQueries(defaultQuery, nextAgents, `${updatedAgent.agentName} 설정과 쿼리 본문이 저장되었습니다.`);
  };

  const handleUpdateAgentStatus = async (id: string, status: AgentQuery['status']) => {
    const nextAgents = agentQueries.map((q) => (q.id === id ? { ...q, status } : q));
    await persistQueries(defaultQuery, nextAgents, `상태가 '${status}'로 저장되었습니다.`);
  };

  const handleAddAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgentName.trim()) return;
    const newAgent: AgentQuery = {
      id: Math.random().toString(36).slice(2, 11),
      agentName: newAgentName.trim(),
      email: newAgentEmail.trim(),
      agency: newAgency.trim(),
      targetNotes: newTargetNotes.trim(),
      fullQueryOverride: novel.defaultQuery || '',
      status: 'Draft',
      isOverride: true,
    };
    const nextAgents = [...agentQueries, newAgent];
    const ok = await persistQueries(defaultQuery, nextAgents, `새 타겟 '${newAgent.agentName}'을 추가했습니다.`);
    if (!ok) return;
    setNewAgentName('');
    setNewAgentEmail('');
    setNewAgency('');
    setNewTargetNotes('');
    setShowAddModal(false);
    setSelectedId(newAgent.id);
  };

  const handleDeleteAgent = async (id: string) => {
    const nextAgents = agentQueries.filter((q) => q.id !== id);
    const ok = await persistQueries(defaultQuery, nextAgents, '선택한 타겟을 삭제했습니다.');
    if (ok && selectedId === id) setSelectedId('DEFAULT');
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((c) => (c === key ? '' : c)), 2200);
    } catch {
      setFeedback({ kind: 'err', text: '클립보드 복사에 실패했습니다. 직접 선택해 복사해 주세요.' });
    }
  };

  const handleIssueScopedInvite = async () => {
    if (!selectedAgent || !hostedInvitesSupported || issuing) return;
    const emailTrimmed = localAgentEmail.trim().toLowerCase();
    if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setFeedback({
        kind: 'err',
        text: '에이전트 이메일 주소를 먼저 입력해 주세요. (발급 내역·열람 횟수 추적 및 회수 관리에 사용됩니다.)',
      });
      return;
    }
    if (!selectedPresetSceneIds.length) {
      setFeedback({ kind: 'err', text: '선택한 공개 범위에 등록된 DB 장면이 없습니다.' });
      return;
    }

    setIssuing(true);
    setFeedback({ kind: 'info', text: '읽기 전용 매직 링크를 발급하는 중입니다…' });
    try {
      const r = await fetch('/api/novel-reader', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + account.token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'create-invite',
          revision: adminData.state.revision,
          sceneIds: selectedPresetSceneIds,
          email: emailTrimmed,
          note: `${selectedAgent.agentName}${localAgentAgency.trim() ? ` (${localAgentAgency.trim()})` : ''} · ${SCOPE_LABELS[scopePreset]}`,
          languages: ['en'],
          durationDays,
          mailLanguage: 'en',
          sendEmail: false,
        }),
      });
      const value = await r.json();
      if (!r.ok) throw new Error(readerMessage(value?.error) + ` (${value?.error || r.status})`);

      setAdminData(value);
      const inv = value.createdInvite;
      setLastIssued({ invite: inv, agentId: selectedAgent.id });

      const expiryStr = inv?.emailDraft?.expiryDateStr || '';
      const scopeStr = inv?.emailDraft?.scopeText || `${selectedPresetSceneIds.length} scenes`;
      const langStr = inv?.emailDraft?.langLabel || 'English Edition';
      const snippet =
        `\n\n---\n` +
        `Private Reading Link (${langStr} · ${scopeStr} · Read-only, no signup required)\n` +
        `${inv.inviteUrl}\n` +
        `(Link expires: ${expiryStr}. English reading only — downloads, search, and printing are disabled; full manuscript link available upon request.)\n` +
        `---`;

      const nextQueryText = localAgentQuery + snippet;
      setLocalAgentQuery(nextQueryText);

      const updatedAgent: AgentQuery = {
        ...selectedAgent,
        email: emailTrimmed,
        agency: localAgentAgency.trim(),
        targetNotes: localAgentNotes.trim(),
        fullQueryOverride: nextQueryText,
        latestInviteId: inv.id,
        isOverride: true,
      };
      const nextAgents = agentQueries.map((q) => (q.id === updatedAgent.id ? updatedAgent : q));
      await persistQueries(
        defaultQuery,
        nextAgents,
        `매직 링크 발급 및 본문 삽입·저장을 완료했습니다 (${scopeStr} · ${durationDays}일 · 다운로드 차단됨).`
      );
    } catch (e: any) {
      setFeedback({ kind: 'err', text: e?.message || '매직 링크 발급에 실패했습니다.' });
    } finally {
      setIssuing(false);
    }
  };

  const handleRevokeInvite = async (inviteId: string, recipientEmail: string) => {
    if (!hostedInvitesSupported || issuing) return;
    if (!window.confirm(`${recipientEmail}의 매직 링크를 즉시 차단(회수)하시겠습니까?\n차단 즉시 해당 링크로는 본문을 열 수 없습니다.`)) {
      return;
    }
    setIssuing(true);
    try {
      const r = await fetch('/api/novel-reader', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + account.token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'revoke-invite',
          revision: adminData.state.revision,
          sceneIds: [],
          inviteId,
        }),
      });
      const value = await r.json();
      if (!r.ok) throw new Error(readerMessage(value?.error) + ` (${value?.error || r.status})`);
      setAdminData(value);
      setFeedback({ kind: 'ok', text: `${recipientEmail}의 매직 링크를 즉시 차단했습니다.` });
    } catch (e: any) {
      setFeedback({ kind: 'err', text: e?.message || '링크 차단에 실패했습니다.' });
    } finally {
      setIssuing(false);
    }
  };

  const markManualMailSent = async (inviteId: string, mode: string) => {
    try {
      const r = await fetch('/api/novel-reader', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + account.token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'mark-invite-sent', inviteId, mode }),
      });
      if (r.ok) setAdminData(await r.json());
    } catch {}
  };

  const matchingInvites = useMemo(() => {
    if (!hostedInvitesSupported || !selectedAgent) return [];
    const emailKey = localAgentEmail.trim().toLowerCase();
    return (adminData.invites || []).filter(
      (inv: any) =>
        (selectedAgent.latestInviteId && inv.id === selectedAgent.latestInviteId) ||
        (emailKey && String(inv.recipientEmail || '').toLowerCase() === emailKey)
    );
  }, [adminData, hostedInvitesSupported, localAgentEmail, selectedAgent]);

  const activeEmailDraft = lastIssued?.agentId === selectedAgent?.id ? lastIssued?.invite?.emailDraft : null;

  return (
    <div className={styles.root}>
      {/* 왼쪽 패널: 타겟 리스트 */}
      <aside className={styles.panel} aria-label="에이전트 쿼리 타겟 목록">
        <div className={styles.sidebarHeader}>
          <div className={styles.sidebarTitleRow}>
            <div className={styles.sidebarTitleGroup}>
              <h2 className={styles.sidebarTitle}>쿼리 타겟 목록</h2>
              <span className={styles.sidebarCount}>{statusCounts.total}명</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className={`${styles.btnPrimary} ${styles.btnPrimaryCompact}`}
            >
              + 타겟 추가
            </button>
          </div>
          <div className={styles.sidebarStats}>
            <span className={styles.statChip}>발송 {statusCounts.sent}</span>
            <span className={styles.statChip}>대기 {statusCounts.draft}</span>
            {statusCounts.full > 0 && <span className={styles.statChip}>Full {statusCounts.full}</span>}
          </div>
          <Link href="/novel/reader-access" className={styles.accessLink}>
            매직링크 장면 선택 · 초대/권한 관리 ↗
          </Link>
        </div>

        <div className={styles.targetList}>
          <button
            type="button"
            onClick={() => {
              setSelectedId('DEFAULT');
              setFeedback(null);
            }}
            className={`${styles.targetCard} ${selectedId === 'DEFAULT' ? styles.targetCardActive : ''}`}
          >
            <div className={styles.targetCardTop}>
              <span className={styles.targetName}>공통 쿼리 템플릿</span>
              <span className={`${styles.badge} ${styles.badgeTemplate}`}>Template</span>
            </div>
            <div className={styles.targetSub}>새 타겟 추가 시 기본 복사되는 영문 템플릿</div>
          </button>

          <div className={styles.divider} />

          {agentQueries.map((agent) => {
            const subParts = [agent.agency, agent.email].filter(Boolean);
            const subText = subParts.length ? subParts.join(' · ') : agent.targetNotes || '연락처 미등록';
            const isSelected = selectedId === agent.id;
            return (
              <button
                type="button"
                key={agent.id}
                onClick={() => {
                  setSelectedId(agent.id);
                  setFeedback(null);
                }}
                className={`${styles.targetCard} ${isSelected ? styles.targetCardActive : ''}`}
              >
                <div className={styles.targetCardTop}>
                  <span className={styles.targetName}>{agent.agentName}</span>
                  <span className={badgeClass(agent.status)}>{agent.status || 'Draft'}</span>
                </div>
                <div className={styles.targetSub}>{subText}</div>
              </button>
            );
          })}

          {agentQueries.length === 0 && (
            <div className={styles.emptyState}>등록된 타겟 에이전트가 없습니다.</div>
          )}
        </div>
      </aside>

      {/* 오른쪽 패널: 에디터 + 매직 링크 발급기 */}
      <section className={styles.panel}>
        {feedback && (
          <div
            role="status"
            className={`${styles.feedback} ${
              feedback.kind === 'ok'
                ? styles.feedbackOk
                : feedback.kind === 'err'
                ? styles.feedbackErr
                : styles.feedbackInfo
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* 공통 본문 뷰 */}
        {selectedId === 'DEFAULT' && (
          <>
            <div className={styles.editorHeader}>
              <div className={styles.editorHeaderTop}>
                <div>
                  <div className={styles.editorEyebrow}>Base Template</div>
                  <h2 className={styles.editorTitle}>공통 쿼리 템플릿</h2>
                  <p className={styles.editorDesc}>
                    새 에이전트 타겟 추가 시 초기값으로 복사됩니다. 본문 원고와 분리된 전용 경로로 안전하게 저장됩니다.
                  </p>
                </div>
                <div className={styles.editorActions}>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleUpdateDefaultQuery()}
                    className={styles.btnPrimary}
                  >
                    {saving ? '저장 중…' : '템플릿 저장하기'}
                  </button>
                </div>
              </div>
            </div>
            <div className={styles.editorBody}>
              <textarea
                value={localDefaultQuery}
                onChange={(e) => setLocalDefaultQuery(e.target.value)}
                className={styles.textarea}
                placeholder={'Dear [Agent Name],\n\nI am seeking representation for my hard science fiction novel...'}
              />
              <div className={styles.editorFooter}>
                <span className={styles.wordMeta}>{countWords(localDefaultQuery).toLocaleString()} words</span>
                <button
                  type="button"
                  onClick={() => void copyText('default-query', localDefaultQuery)}
                  className={styles.btnSecondary}
                >
                  {copiedKey === 'default-query' ? '복사되었습니다' : '템플릿 전체 복사'}
                </button>
              </div>
            </div>
          </>
        )}

        {/* 에이전트 타겟 뷰 */}
        {selectedId !== 'DEFAULT' && selectedAgent && (
          <>
            <div className={styles.editorHeader}>
              <div className={styles.editorHeaderTop}>
                <div>
                  <div className={styles.editorEyebrow}>{selectedAgent.agency || 'Literary Agent'}</div>
                  <h2 className={styles.editorTitle}>{selectedAgent.agentName}</h2>
                </div>
                <div className={styles.editorActions}>
                  <select
                    aria-label="진행 상태"
                    value={selectedAgent.status || 'Draft'}
                    disabled={saving}
                    onChange={(e) => void handleUpdateAgentStatus(selectedAgent.id, e.target.value as AgentQuery['status'])}
                    className={selectStatusClass(selectedAgent.status)}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Sent">Sent</option>
                    <option value="Full Request">Full Request</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSaveAgentQuery()}
                    className={styles.btnPrimary}
                  >
                    {saving ? '저장 중…' : '저장하기'}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      if (window.confirm('정말 삭제하시겠습니까?')) {
                        void handleDeleteAgent(selectedAgent.id);
                      }
                    }}
                    className={styles.btnDanger}
                  >
                    삭제
                  </button>
                </div>
              </div>

              <div className={styles.metaGrid}>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>이메일 (매직 링크 필수)</span>
                  <input
                    type="email"
                    value={localAgentEmail}
                    onChange={(e) => setLocalAgentEmail(e.target.value)}
                    placeholder="agent@agency.com"
                    className={styles.input}
                  />
                </label>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>소속 에이전시</span>
                  <input
                    type="text"
                    value={localAgentAgency}
                    onChange={(e) => setLocalAgentAgency(e.target.value)}
                    placeholder="선택 사항"
                    className={styles.input}
                  />
                </label>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>타겟 노트</span>
                  <input
                    type="text"
                    value={localAgentNotes}
                    onChange={(e) => setLocalAgentNotes(e.target.value)}
                    placeholder="예: 하드 SF 선호"
                    className={styles.input}
                  />
                </label>
              </div>
            </div>

            {/* 읽기 전용 매직 링크 발급 패널 */}
            <div className={styles.inviteCard}>
              <div className={styles.inviteTop}>
                <div className={styles.inviteTitleGroup}>
                  <span className={styles.invitePill}>영문 전용 · 읽기 전용 · 검색/다운로드/부록/인쇄 차단</span>
                  <span className={styles.inviteHeading}>조건부 매직 링크 발급 (무가입)</span>
                </div>
                <Link href="/novel/reader-access" className={styles.inlineLink}>
                  장면별 세부 선택 ↗
                </Link>
              </div>

              {adminStatus === 'loading' && (
                <p className={styles.mutedText}>매직 링크 발급 서버 상태를 확인 중입니다…</p>
              )}

              {adminStatus !== 'loading' && !hostedInvitesSupported && (
                <div className={styles.noticeRow}>
                  <p className={styles.mutedText} style={{ margin: 0, maxWidth: '520px' }}>
                    현재 로컬호스트(127.0.0.1)에서는 로컬 파일 저장소만 사용하므로 외부 에이전트에게 보낼 실제 매직 링크는 <strong>프로덕션 사이트</strong>에서 발급해야 합니다. (이메일·메모·쿼리 본문 저장은 로컬에서도 바로 DB에 반영됩니다.)
                  </p>
                  <a
                    href={PROD_QUERY_URL}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.btnPrimary}
                  >
                    프로덕션에서 링크 발급 ↗
                  </a>
                </div>
              )}

              {hostedInvitesSupported && (
                <>
                  {unreadySceneCount > 0 && (
                    <div className={styles.syncNotice}>
                      <span>
                        DB 미등록/갱신 대기 장면 <strong>{unreadySceneCount}개</strong>가 있습니다. (프롤로그 외 구간 발급 전 1회 동기화 필요)
                      </span>
                      <button
                        type="button"
                        disabled={issuing}
                        onClick={() => void handleSyncAllScenes()}
                        className={`${styles.btnPrimary} ${styles.btnPrimaryCompact}`}
                      >
                        {issuing ? '동기화 중…' : '전권 68장면 원터치 DB 동기화'}
                      </button>
                    </div>
                  )}

                  <div className={styles.metaGrid}>
                    <label className={styles.field}>
                      <span className={styles.fieldLabel}>공개 범위</span>
                      <select
                        value={scopePreset}
                        onChange={(e) => setScopePreset(e.target.value as ScopePreset)}
                        className={styles.select}
                      >
                        <option value="PRO">프롤로그만 (5장면 · 권장 · 첫 투고)</option>
                        <option value="PRO+A0">프롤로그 + 제0막</option>
                        <option value="PRO+A0+A1">프롤로그 ~ 제1막</option>
                        <option value="FULL">전권 (68장면 · Full Request)</option>
                      </select>
                    </label>
                    <div className={styles.field}>
                      <span className={styles.fieldLabel}>허용 언어</span>
                      <div className={styles.readonlyField}>English 전용 (고정)</div>
                    </div>
                    <label className={styles.field}>
                      <span className={styles.fieldLabel}>열람 유효기간</span>
                      <select
                        value={String(durationDays)}
                        onChange={(e) => setDurationDays(Number(e.target.value))}
                        className={styles.select}
                      >
                        <option value="7">7일</option>
                        <option value="14">14일 (권장)</option>
                        <option value="30">30일</option>
                        <option value="90">90일</option>
                      </select>
                    </label>
                  </div>

                  <div className={styles.inviteFoot}>
                    <span className={styles.inviteMetaText}>
                      선택됨: <strong>{selectedPresetSceneIds.length}장면</strong> · EN 전용 (고정) · {durationDays}일 (발급 시 아래 에디터에 링크 자동 삽입·저장)
                    </span>
                    <button
                      type="button"
                      disabled={issuing || saving || !selectedPresetSceneIds.length}
                      onClick={() => void handleIssueScopedInvite()}
                      className={styles.btnPrimary}
                    >
                      {issuing ? '발급 중…' : '읽기 전용 매직 링크 발급 + 본문 삽입'}
                    </button>
                  </div>

                  {lastIssued?.agentId === selectedAgent.id && lastIssued?.invite?.inviteUrl && (
                    <div className={styles.issuedBox}>
                      <div className={styles.issuedUrl}>{lastIssued.invite.inviteUrl}</div>
                      <div className={styles.issuedActions}>
                        <button
                          type="button"
                          onClick={() => void copyText('url', lastIssued.invite.inviteUrl)}
                          className={`${styles.btnPrimary} ${styles.btnPrimaryCompact}`}
                        >
                          {copiedKey === 'url' ? '링크 복사됨' : '링크만 복사'}
                        </button>
                        {activeEmailDraft?.gmailHref && (
                          <a
                            href={activeEmailDraft.gmailHref}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => void markManualMailSent(lastIssued.invite.id, 'gmail-web')}
                            className={`${styles.btnSecondary} ${styles.btnPrimaryCompact}`}
                          >
                            Gmail 웹 열기 ↗
                          </a>
                        )}
                        {activeEmailDraft?.mailtoHref && (
                          <a
                            href={activeEmailDraft.mailtoHref}
                            onClick={() => void markManualMailSent(lastIssued.invite.id, 'mailto-app')}
                            className={`${styles.btnSecondary} ${styles.btnPrimaryCompact}`}
                          >
                            기본 메일 앱 열기 ↗
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {matchingInvites.length > 0 && (
                    <div className={styles.historyBlock}>
                      <p className={styles.historyTitle}>발급된 링크 이력 ({matchingInvites.length}건)</p>
                      {matchingInvites.map((inv: any) => {
                        const revoked = Boolean(inv.revokedAt);
                        const expired = !revoked && new Date(inv.expiresAt).getTime() <= Date.now();
                        return (
                          <div key={inv.id} className={styles.historyRow}>
                            <div className={styles.historyInfo}>
                              <span
                                className={`${styles.badge} ${
                                  revoked
                                    ? styles.badgeRejected
                                    : expired
                                    ? styles.badgeDraft
                                    : styles.badgeFull
                                }`}
                              >
                                {revoked ? '차단됨' : expired ? '만료됨' : '열람 유효'}
                              </span>
                              <span className={styles.monoEmail}>{inv.recipientEmail}</span>
                              <span>
                                {(inv.languages || []).map((l: string) => l.toUpperCase()).join('+')} · {(inv.sceneIds || []).length}장면 · 만료 {new Date(inv.expiresAt).toISOString().slice(0, 10)} · 열람 {inv.openCount || 0}회
                              </span>
                            </div>
                            {!revoked && !expired && (
                              <button
                                type="button"
                                disabled={issuing}
                                onClick={() => void handleRevokeInvite(inv.id, inv.recipientEmail)}
                                className={styles.btnDanger}
                              >
                                즉시 차단
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className={styles.editorBody}>
              <textarea
                value={localAgentQuery}
                onChange={(e) => setLocalAgentQuery(e.target.value)}
                className={styles.textarea}
                placeholder="해당 에이전트에게 보낼 전체 쿼리를 수정하세요..."
              />
              <div className={styles.editorFooter}>
                <span className={styles.wordMeta}>{countWords(localAgentQuery).toLocaleString()} words</span>
                <button
                  type="button"
                  onClick={() => void copyText('query', localAgentQuery)}
                  className={styles.btnSecondary}
                >
                  {copiedKey === 'query' ? '복사되었습니다' : '이 쿼리 전체 복사'}
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* 새 타겟 추가 모달 */}
      {showAddModal && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-agent-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddModal(false);
          }}
        >
          <div className={styles.modalCard}>
            <h2 id="add-agent-title" className={styles.modalTitle}>새 에이전트 타겟 추가</h2>
            <form onSubmit={(e) => void handleAddAgent(e)} className={styles.modalForm}>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>에이전트 이름 *</span>
                <input
                  type="text"
                  value={newAgentName}
                  onChange={(e) => setNewAgentName(e.target.value)}
                  className={styles.input}
                  placeholder="예: Jack Mozley"
                  required
                />
              </label>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>이메일 (매직 링크 발급용)</span>
                <input
                  type="email"
                  value={newAgentEmail}
                  onChange={(e) => setNewAgentEmail(e.target.value)}
                  className={styles.input}
                  placeholder="agent@agency.com"
                />
              </label>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>소속 에이전시</span>
                <input
                  type="text"
                  value={newAgency}
                  onChange={(e) => setNewAgency(e.target.value)}
                  className={styles.input}
                  placeholder="선택 사항"
                />
              </label>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>타겟 노트</span>
                <input
                  type="text"
                  value={newTargetNotes}
                  onChange={(e) => setNewTargetNotes(e.target.value)}
                  className={styles.input}
                  placeholder="예: 양자역학 박사, 하드 SF 선호"
                />
              </label>
              <div className={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className={styles.btnSecondary}
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className={styles.btnPrimary}
                >
                  {saving ? '추가 중…' : '추가하기'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
