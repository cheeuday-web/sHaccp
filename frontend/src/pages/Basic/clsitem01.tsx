import { useCallback, useEffect, useRef, useState } from 'react'
import apiClient from '../../api/apiClient'
import styles from './clsitem01.module.css'
import ChatWidget from './ChatWidget'

interface ClsItem {
  itemClsCd: string
  itemClsNm: string
  itemClsLvl: number | string
  itemClsSpec: string
  upperItemClsCd: string
  sortSeq: number | string
  useYn: string
  regDt?: string
  regUserId?: string
  updDt?: string
  updUserId?: string
  _isNew?: boolean
  _isModified?: boolean
  _tempId?: string
}

const getRowKey = (row: ClsItem) => (row._isNew ? row._tempId! : row.itemClsCd)

const LEVEL_OPTIONS = [
  { value: 1, label: '대분류' },
  { value: 2, label: '중분류' },
  { value: 3, label: '소분류' },
]

function LevelBadge({ lvl }: { lvl: number | string }) {
  const n = Number(lvl)
  if (n === 1) return <span className={styles.badgePrimary}>대분류</span>
  if (n === 2) return <span className={styles.badgeSuccess}>중분류</span>
  if (n === 3) return <span className={styles.badgePurple}>소분류</span>
  return <span>{lvl}</span>
}

export default function Clsitem01() {
  const [searchCd, setSearchCd] = useState('')
  const [searchNm, setSearchNm] = useState('')
  const [searchSpec, setSearchSpec] = useState('')
  const [searchUseYn, setSearchUseYn] = useState('')
  const [searchRegDtFrom, setSearchRegDtFrom] = useState('')
  const [searchRegDtTo, setSearchRegDtTo] = useState('')
  const [searchUpdDtFrom, setSearchUpdDtFrom] = useState('')
  const [searchUpdDtTo, setSearchUpdDtTo] = useState('')
  const [rows, setRows] = useState<ClsItem[]>([])
  const [selectedCds, setSelectedCds] = useState<Set<string>>(new Set())
  const [saving, setSaving] = useState(false)
  const newNmRef = useRef<HTMLInputElement>(null)

  const fetchList = useCallback(async (
    overrideCd?: string, overrideNm?: string, overrideSpec?: string, overrideUseYn?: string,
    overrideRegFrom?: string, overrideRegTo?: string, overrideUpdFrom?: string, overrideUpdTo?: string,
  ) => {
    try {
      const res = await apiClient.get('/basic/clsitem/list', {
        params: {
          itemClsCd: overrideCd ?? searchCd,
          itemClsNm: overrideNm ?? searchNm,
          itemClsSpec: overrideSpec ?? searchSpec,
          useYn: overrideUseYn ?? searchUseYn,
          regDtFrom: overrideRegFrom ?? searchRegDtFrom,
          regDtTo: overrideRegTo ?? searchRegDtTo,
          updDtFrom: overrideUpdFrom ?? searchUpdDtFrom,
          updDtTo: overrideUpdTo ?? searchUpdDtTo,
        },
      })
      setRows(res.data.map((r: ClsItem) => ({ ...r, _isNew: false, _isModified: false })))
      setSelectedCds(new Set())
    } catch (e) {
      console.error('조회 오류', e)
    }
  }, [searchCd, searchNm, searchSpec, searchUseYn, searchRegDtFrom, searchRegDtTo, searchUpdDtFrom, searchUpdDtTo])

  const handleAiQuery = (data: Record<string, unknown>) => {
    if (data.showAll) {
      setSearchCd('')
      setSearchNm('')
      setSearchSpec('')
      setSearchUseYn('')
      setSearchRegDtFrom('')
      setSearchRegDtTo('')
      setSearchUpdDtFrom('')
      setSearchUpdDtTo('')
      fetchList('', '', '', '', '', '', '', '')
      return
    }
    const cd = data.itemClsCd as string | undefined
    const nm = data.itemClsNm as string | undefined
    const spec = data.itemClsSpec as string | undefined
    const useYn = data.useYn as string | undefined
    const regFrom = data.regDtFrom as string | undefined
    const regTo = data.regDtTo as string | undefined
    const updFrom = data.updDtFrom as string | undefined
    const updTo = data.updDtTo as string | undefined
    if (cd) setSearchCd(cd)
    if (nm) setSearchNm(nm)
    if (spec) setSearchSpec(spec)
    if (useYn) setSearchUseYn(useYn)
    if (regFrom) setSearchRegDtFrom(regFrom)
    if (regTo) setSearchRegDtTo(regTo)
    if (updFrom) setSearchUpdDtFrom(updFrom)
    if (updTo) setSearchUpdDtTo(updTo)
    fetchList(cd, nm, spec, useYn, regFrom, regTo, updFrom, updTo)
  }

  const handleAiCreate = async (data: Record<string, unknown>) => {
    const itemClsNm = (data.itemClsNm as string | undefined)?.trim()
    const itemClsSpec = (data.itemClsSpec as string | undefined)?.trim()
    if (!itemClsNm || !itemClsSpec) {
      alert('AI 등록 요청에 품목명 또는 품목규격이 없습니다.')
      return
    }
    const itemClsLvl = Number(data.itemClsLvl) || 1
    const useYn = (data.useYn as string | undefined) || 'Y'
    const upperItemClsCd = (data.upperItemClsCd as string | undefined) || null
    try {
      await apiClient.post('/basic/clsitem/save', [{
        itemClsNm, itemClsSpec, itemClsLvl, useYn, upperItemClsCd, sortSeq: 0, newRecord: true,
      }])
      fetchList()
    } catch (e) {
      console.error('AI 등록 오류', e)
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
      alert(msg || 'AI 등록 중 오류가 발생했습니다.')
    }
  }

  const handleAiDelete = async (data: Record<string, unknown>) => {
    let itemClsCd = data.itemClsCd as string | undefined
    const itemClsNm = data.itemClsNm as string | undefined
    if (!itemClsCd && itemClsNm) {
      const matches = rows.filter(r => !r._isNew && r.itemClsNm === itemClsNm)
      if (matches.length === 0) {
        alert(`"${itemClsNm}" 품목을 현재 화면에서 찾을 수 없습니다. 먼저 조회해주세요.`)
        return
      }
      if (matches.length > 1) {
        alert(`"${itemClsNm}"에 해당하는 품목이 여러 건입니다. 품목코드로 다시 요청해주세요.`)
        return
      }
      itemClsCd = matches[0].itemClsCd
    }
    if (!itemClsCd) {
      alert('삭제할 품목을 특정할 수 없습니다.')
      return
    }
    if (!window.confirm(`품목코드 ${itemClsCd}${itemClsNm ? ` (${itemClsNm})` : ''}을(를) 삭제하시겠습니까?`)) return
    try {
      await apiClient.delete(`/basic/clsitem/${itemClsCd}`)
      fetchList()
    } catch (e) {
      console.error('AI 삭제 오류', e)
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
      alert(msg || 'AI 삭제 중 오류가 발생했습니다.')
    }
  }

  useEffect(() => { fetchList() }, [])

  const handleNew = () => {
    const newRow: ClsItem = {
      itemClsCd: '',
      itemClsNm: '',
      itemClsLvl: 1,
      itemClsSpec: '',
      upperItemClsCd: '',
      sortSeq: 0,
      useYn: 'Y',
      _isNew: true,
      _isModified: true,
      _tempId: crypto.randomUUID(),
    }
    setRows(prev => [...prev, newRow])
    setTimeout(() => newNmRef.current?.focus(), 50)
  }

  const handleReset = () => {
    setSearchCd('')
    setSearchNm('')
    setSearchSpec('')
    setSearchUseYn('')
    setSearchRegDtFrom('')
    setSearchRegDtTo('')
    setSearchUpdDtFrom('')
    setSearchUpdDtTo('')
  }

  const handleCellChange = (idx: number, field: keyof ClsItem, value: string | number) => {
    setRows(prev =>
      prev.map((r, i) => i === idx ? { ...r, [field]: value, _isModified: true } : r)
    )
  }

  const handleSave = async () => {
    if (saving) return
    const dirty = rows.filter(r => r._isModified)
    if (dirty.length === 0) { alert('변경된 내역이 없습니다.'); return }
    if (dirty.some(r => !String(r.itemClsNm).trim())) { alert('품목명을 입력해주세요.'); return }
    if (dirty.some(r => r.itemClsLvl === '' || r.itemClsLvl == null)) { alert('분류레벨을 입력해주세요.'); return }
    if (dirty.some(r => !String(r.itemClsSpec).trim())) { alert('품목규격을 입력해주세요.'); return }
    setSaving(true)
    try {
      const payload = dirty.map(({ _isNew, _isModified, ...rest }) => ({ ...rest, newRecord: !!_isNew }))
      await apiClient.post('/basic/clsitem/save', payload)
      alert('저장되었습니다.')
      fetchList()
    } catch (e) {
      console.error('저장 오류', e)
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
      alert(msg || '저장 중 오류가 발생했습니다.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (selectedCds.size === 0) { alert('삭제할 항목을 선택해주세요.'); return }
    if (!window.confirm(`${selectedCds.size}건을 삭제하시겠습니까?`)) return
    try {
      const targets = rows.filter(r => selectedCds.has(getRowKey(r)) && !r._isNew)
      await Promise.all(targets.map(r => apiClient.delete(`/basic/clsitem/${r.itemClsCd}`)))
      setRows(prev => prev.filter(r => !selectedCds.has(getRowKey(r))))
      setSelectedCds(new Set())
      alert('삭제되었습니다.')
    } catch (e) {
      console.error('삭제 오류', e)
      alert('삭제 중 오류가 발생했습니다.')
      fetchList()
    }
  }

  const toggleSelect = (cd: string) =>
    setSelectedCds(prev => { const n = new Set(prev); n.has(cd) ? n.delete(cd) : n.add(cd); return n })

  const toggleAll = (checked: boolean) =>
    setSelectedCds(checked ? new Set(rows.map(getRowKey)) : new Set())

  const dbRows = rows.filter(r => !r._isNew)
  const newRows = rows.filter(r => r._isNew)

  return (
    <div className={styles.page}>
      {/* 상단 헤더 */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h2>품목분류마스터</h2>
          <p className={styles.breadcrumb}>기준정보관리 &gt; 품목관리 &gt; 품목분류마스터</p>
        </div>
        <div className={styles.headerBtns}>
          <button className={styles.btnNew} onClick={handleNew}>+ 신규</button>
          <button className={styles.btnQuery} onClick={() => fetchList()}>&#128269; 조회</button>
          <button className={styles.btnReset} onClick={handleReset}>&#8635; 초기화</button>
          <button className={styles.btnSave} onClick={handleSave} disabled={saving}>&#128190; {saving ? '저장 중...' : '저장'}</button>
          <button className={styles.btnDel} onClick={handleDelete}>&#128465; 삭제</button>
        </div>
      </div>

      <div className={styles.content}>
        {/* 결과 정보 바 */}
        <div className={styles.resultBar}>
          <span className={styles.resultCount}>
            조회결과 총 <strong>{dbRows.length}</strong>건
          </span>
          {newRows.length > 0 && (
            <span className={styles.newRowLegend}>
              <i className={styles.legendBox} />
              신규 입력 대기 행
            </span>
          )}
        </div>

        {/* 그리드 */}
        <div className={styles.gridWrap}>
          <table className={styles.grid}>
            <thead>
              <tr>
                <th style={{ width: 36 }}>
                  <input type="checkbox"
                    checked={rows.length > 0 && selectedCds.size === rows.length}
                    onChange={e => toggleAll(e.target.checked)} />
                </th>
                <th style={{ width: 40 }}>No</th>
                <th style={{ width: 110 }}>품목코드<span className={styles.required}>*</span></th>
                <th style={{ width: 160 }}>품목명<span className={styles.required}>*</span></th>
                <th style={{ width: 140 }}>품목규격<span className={styles.required}>*</span></th>
                <th style={{ width: 100 }}>분류레벨<span className={styles.required}>*</span></th>
                <th style={{ width: 120 }}>상위분류코드</th>
                <th style={{ width: 70 }}>사용여부<span className={styles.required}>*</span></th>
                <th style={{ width: 145 }}>등록일시</th>
                <th style={{ width: 80 }}>등록자ID</th>
                <th style={{ width: 145 }}>수정일시</th>
                <th style={{ width: 80 }}>수정자ID</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={12} className={styles.empty}>조회된 데이터가 없습니다.</td>
                </tr>
              )}
              {rows.map((row, idx) => (
                <tr key={getRowKey(row)}
                  className={row._isNew ? styles.newRow : row._isModified ? styles.modifiedRow : ''}>
                  <td>
                    <input type="checkbox" checked={selectedCds.has(getRowKey(row))}
                      onChange={() => toggleSelect(getRowKey(row))} />
                  </td>
                  <td className={styles.tdReadOnly}>{row._isNew ? '' : idx + 1}</td>
                  {/* 품목코드 (저장 시 서버 쿼리에서 자동채번, 입력 불가) */}
                  <td className={`${styles.tdReadOnly} ${styles.tdLeft}`}>
                    {row._isNew
                      ? <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>자동채번</span>
                      : row.itemClsCd}
                  </td>
                  {/* 품목명 */}
                  <td className={styles.tdLeft}>
                    <input ref={row._isNew && newRows.indexOf(row) === 0 ? newNmRef : undefined}
                      value={row.itemClsNm}
                      onChange={e => handleCellChange(idx, 'itemClsNm', e.target.value)}
                      className={styles.cellInput} placeholder="품목명 입력" />
                  </td>
                  {/* 품목규격 */}
                  <td className={styles.tdLeft}>
                    <input value={row.itemClsSpec}
                      onChange={e => handleCellChange(idx, 'itemClsSpec', e.target.value)}
                      className={styles.cellInput} placeholder="규격 입력" />
                  </td>
                  {/* 분류레벨 */}
                  <td>
                    <select value={row.itemClsLvl}
                      onChange={e => handleCellChange(idx, 'itemClsLvl', Number(e.target.value))}
                      className={styles.cellSelect}>
                      {LEVEL_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </td>
                  {/* 상위분류코드 */}
                  <td>
                    <div className={styles.upperCdGroup}>
                      <input value={row.upperItemClsCd || ''}
                        onChange={e => handleCellChange(idx, 'upperItemClsCd', e.target.value)}
                        className={styles.cellInput} placeholder="—" />
                      <button className={styles.btnSearch}>&#128269;</button>
                    </div>
                  </td>
                  {/* 사용여부 */}
                  <td>
                    <select value={row.useYn || 'Y'}
                      onChange={e => handleCellChange(idx, 'useYn', e.target.value)}
                      className={styles.cellSelect} style={{ width: 60 }}>
                      <option value="Y">Y</option>
                      <option value="N">N</option>
                    </select>
                  </td>
                  {/* 등록일시 */}
                  <td className={`${styles.tdReadOnly} ${row._isNew ? styles.autoText : ''}`}>
                    {row._isNew ? '등록 시 자동입력' : (row.regDt || '—')}
                  </td>
                  {/* 등록자ID */}
                  <td className={`${styles.tdReadOnly} ${row._isNew ? styles.autoText : ''}`}>
                    {row._isNew ? '등록 시 자동입력' : (row.regUserId || '—')}
                  </td>
                  {/* 수정일시 */}
                  <td className={styles.tdReadOnly}>{row.updDt || '—'}</td>
                  {/* 수정자ID */}
                  <td className={styles.tdReadOnly}>{row.updUserId || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* 하단 바 */}
          <div className={styles.footer}>
            <span>전체 {rows.length}행{newRows.length > 0 ? ` (등록대기 ${newRows.length}행 포함)` : ''}</span>
            <div className={styles.pagination}>
              <button className={styles.pageBtn}>&lt;</button>
              <button className={`${styles.pageBtn} ${styles.pageBtnActive}`}>1</button>
              <button className={styles.pageBtn}>&gt;</button>
            </div>
          </div>
        </div>

        {/* AI 채팅창 */}
        <ChatWidget actions={{ CLICK_QUERY: handleAiQuery, CREATE_ITEM: handleAiCreate, DELETE_ITEM: handleAiDelete }} />
      </div>
    </div>
  )
}
