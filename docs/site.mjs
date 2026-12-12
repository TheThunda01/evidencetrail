import {REQUIRED_COLUMNS, EVIDENCE_STATUSES, parseCSV, applyMapping, audit, compare, csvExport} from './web-core.mjs';
import { loadInitialExamples, replaceSource } from './web-source.mjs';

const APP_VERSION = '0.3.0';
const LABELS = {record_id:'Record ID',report_id:'Report ID',field:'Extraction field',value:'Extracted value',evidence_status:'Evidence status',source_locator:'Source locator',review_status:'Review status'};
const CHOICES = ['Use first reviewer','Use second reviewer','Enter a different value','Defer'];
const COMPARISON_COLUMNS = ['report_id','field','left_row','right_row','left_record_id','right_record_id','left_value','right_value','left_evidence_status','right_evidence_status','left_source_locator','right_source_locator','status','different_fields','locator_diff'];
const MAX_BYTES = 5 * 1024 * 1024;
let examples, serial = 0;
const state = {audit:{source:null,mapping:{},result:null},comparison:{sources:[null,null],mappings:[{},{}],result:null,decisions:[]}};
const $ = id => document.getElementById(id);
function node(tag, text='', className='') { const result=document.createElement(tag); if(text!==undefined) result.textContent=String(text); if(className) result.className=className; return result; }
function append(parent,...children) { children.filter(Boolean).forEach(child=>parent.append(child)); return parent; }
function button(text,action,style='') { const result=node('button',text,style); result.type='button'; result.addEventListener('click',action); return result; }
function field(label,control,help='') { const id=`field-${++serial}`; control.id=id; const text=node('label',label,'field-label'); text.htmlFor=id; const wrapper=append(node('div','','form-field'),text,control); if(help) append(wrapper,node('p',help,'help')); return wrapper; }
function select(options,value='',label='') { const result=node('select'); result.className='control'; for(const [key,text] of options) { const option=node('option',text); option.value=key; result.append(option); } result.value=value; if(label) result.setAttribute('aria-label',label); return result; }
function input(type='text') { const result=node('input'); result.type=type; result.className='control'; return result; }
function notice(parent,message,error=false) { const box=node('p',message,`notice ${error?'error':'info'}`); box.setAttribute('role',error?'alert':'status'); append(parent,box); return box; }
function heading(parent,number,title,description='') { append(parent,append(node('div','','section-head'),node('span',number,'step'),append(node('div'),node('h2',title),description?node('p',description,'help'):null))); }
function download(name,content,type='text/csv;charset=utf-8') { const url=URL.createObjectURL(new Blob([content],{type})); const link=node('a'); link.href=url; link.download=name; document.body.append(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000); }
function jsonDownload(name,content) { download(name,JSON.stringify(content,null,2)+'\n','application/json;charset=utf-8'); }
function safeText(value) { if(value===null||value===undefined) return ''; if(Array.isArray(value)) return value.join(', '); return String(value); }
function table(parent, rows, columns, empty = 'No records to display.') {
  if (!rows.length) return notice(parent, empty);
  const container = node('div', '', 'table-wrap');
  container.tabIndex = 0;
  container.setAttribute('role', 'region');
  container.setAttribute('aria-label', columns.map(([, label]) => label).slice(0, 3).join(', '));
  const grid = node('table');
  grid.setAttribute('role', 'table');
  const header = grid.createTHead().insertRow();
  header.setAttribute('role', 'row');
  for (const [, label] of columns) {
    const th = node('th', label);
    th.scope = 'col';
    th.setAttribute('role', 'columnheader');
    header.append(th);
  }
  const body = grid.createTBody();
  body.setAttribute('role', 'rowgroup');
  for (const row of rows.slice(0, 200)) {
    const tr = body.insertRow();
    tr.setAttribute('role', 'row');
    for (const [key, label, renderCell] of columns) {
      const td = tr.insertCell();
      td.setAttribute('role', 'cell');
      const mobileLabel = node('span', label, 'mobile-label');
      mobileLabel.setAttribute('aria-hidden', 'true');
      if (renderCell) {
        append(td, mobileLabel, renderCell(row));
        continue;
      }
      const value = safeText(row[key]);
      const style = ['severity', 'status'].includes(key) ? `tag ${value.toLowerCase().replaceAll(' ', '-')}` : '';
      append(td, mobileLabel, node('span', value, style));
    }
  }
  if (rows.length > 200) {
    grid.createCaption().textContent = `Showing the first 200 of ${rows.length.toLocaleString()} records. Downloads include all records.`;
  }
  append(parent, append(container, grid));
  return container;
}

function focusResults(output) {
  const heading = output.querySelector('h2, [role="alert"]');
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ block: 'start' });
}
function metrics(parent,items) { const group=node('div','',`metrics ${items.length>4?'six':''}`); for(const [label,count] of items) append(group,append(node('div','','metric'),node('strong',Number(count).toLocaleString()),node('span',label))); parent.append(group); }
async function sha256(bytes) { const digest=await crypto.subtle.digest('SHA-256',bytes); return [...new Uint8Array(digest)].map(value=>value.toString(16).padStart(2,'0')).join(''); }
async function sourceFrom(name,bytes) { if(bytes.byteLength>MAX_BYTES) throw Error('This CSV exceeds the 5 MiB limit.'); const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes); const table=parseCSV(text); return {filename:name,sha256:await sha256(bytes),table}; }
function sourceSummary(parent,source) { const card=node('div','','source-card'); append(card,node('p',source.filename),node('p',`${source.table.rows.length.toLocaleString()} records · ${source.table.headers.length} columns`)); const details=node('details'); append(details,node('summary','Source fingerprint (SHA-256)'),node('code',source.sha256)); append(parent,append(card,details)); }
function mappingPanel(parent,source,mapping,onChange,prefix='') { append(parent,node('p','Exact header names are prefilled. Review all seven assignments; evidence and review status labels are not translated.','help')); const grid=node('div','','mapping-grid'); for(const canonical of REQUIRED_COLUMNS) { const control=select([['','Choose a column'],...source.table.headers.map(name=>[name,name])],mapping[canonical]||''); control.addEventListener('change',()=>{mapping[canonical]=control.value;onChange();}); append(grid,field(`${prefix}${LABELS[canonical]||canonical}`,control)); } parent.append(grid); }
function complete(mapping) { return REQUIRED_COLUMNS.every(key=>mapping[key]); }
function auditProvenance() { const source=state.audit.source; return {application_version:APP_VERSION,filename:source.filename,sha256:source.sha256,mapping:{...state.audit.mapping}}; }
function comparisonProvenance() { const current=state.comparison; return {application_version:APP_VERSION,compared_columns:['value','evidence_status'],first:{filename:current.sources[0].filename,sha256:current.sources[0].sha256,mapping:{...current.mappings[0]}},second:{filename:current.sources[1].filename,sha256:current.sources[1].sha256,mapping:{...current.mappings[1]}},key_columns:['report_id','field']}; }
function clearComparison() { state.comparison.result=null; state.comparison.decisions=[]; }
async function loadSample(workflow, index, key) {
  const bytes = new TextEncoder().encode(examples[key].csv);
  await load(workflow, index, async () => ({
    ...await sourceFrom(examples[key].filename, bytes),
    example: key
  }));
}
async function load(workflow, index, read) {
  const panel = $(workflow === 'audit' ? 'audit-panel' : 'compare-panel');
  const target = () => panel.querySelector(`[data-upload-slot="${index}"]`);
  target()?.querySelector('[role="alert"]')?.remove();
  try {
    if (await replaceSource(state, workflow, index, read)) render(workflow);
  } catch (error) {
    notice(target() || panel, error.message || 'The CSV could not be read.', true);
  }
}
function sourceControls(parent,workflow,index,samples,label) { const actions=node('div','','actions'); if(examples) for(const [name,key] of samples) append(actions,button(name,()=>loadSample(workflow,index,key),'small-button')); append(parent,actions); const file=input('file'); file.accept='.csv,text/csv'; file.className=''; file.addEventListener('change',event=>{const chosen=event.currentTarget.files[0]; if(!chosen) return; load(workflow,index,async()=>{ if(!chosen.name.toLowerCase().endsWith('.csv')) throw Error('Choose a UTF-8 CSV file ending in .csv. Excel files can be opened in the Python app.'); if(chosen.size>MAX_BYTES) throw Error('This CSV exceeds the 5 MiB limit.'); return sourceFrom(chosen.name,await chosen.arrayBuffer()); });}); const upload=field(label,file); upload.className+=' file-field'; upload.dataset.uploadSlot=String(index); parent.append(upload); }
function render(workflow) { if(workflow==='audit') renderAudit(); else renderComparison(); }
function renderAudit() {
  const panel=$('audit-panel'); panel.replaceChildren(); const current=state.audit;
  const demo = node('aside', '', 'demo-action');
  demo.hidden = true;
  panel.append(demo);
  heading(panel,'1','Choose a table','Load an example or open your own UTF-8 CSV.');
  sourceControls(panel,'audit',0,[['Load demo','demo'],['Load clean table','clean']],'Upload a CSV');
  if(examples) append(panel,button('Download demo CSV',()=>download(examples.demo.filename,examples.demo.csv),'text-button'));
  if(!current.source) {notice(panel,'Choose a table to review its column mapping.');return;}
  sourceSummary(panel,current.source);
  heading(panel,'2','Review the column mapping','Each source column can map to one required field. Additional columns are left out of the audit.');
  const mapping = node('div', '', 'section');
  const output = node('div');
  function runAudit() {
    output.replaceChildren();
    try {
      current.result = audit(applyMapping(current.source.table, current.mapping));
      renderAuditResults(output);
    } catch (error) {
      current.result = null;
      notice(output, error.message, true);
    }
    focusResults(output);
  }
  const run = button('Run audit', runAudit, 'primary');
  function updateControls() {
    run.disabled = !complete(current.mapping);
    demo.hidden = current.source.example !== 'demo'
      || !REQUIRED_COLUMNS.every(key => current.mapping[key] === key);
  }
  append(demo, append(node('div'), node('h2', 'Find the missing source in row 6'),
    node('p', 'The example has 20 synthetic rows and five planted findings. Check why R005 needs a source locator.')),
    button('Run demo audit', runAudit, 'primary'));
  updateControls();
  mappingPanel(mapping, current.source, current.mapping, () => {
    current.result = null;
    output.replaceChildren();
    updateControls();
  });
  append(panel, mapping, run, output);
  if (current.result) renderAuditResults(output);
}
function renderAuditResults(parent) {
  parent.replaceChildren(); parent.className='results'; const result=state.audit.result;
  heading(parent,'3','Read the audit','A clean result means these rules found no issues. It does not establish scientific accuracy.');
  const errors=result.findings.filter(item=>item.severity==='error').length, review=result.findings.filter(item=>item.severity==='review').length;
  metrics(parent,[['Extraction records',result.records_count],['Distinct report IDs',result.report_count],['Error findings',errors],['Items for review',review]]);
  append(parent,node('p','Report IDs identify source reports, not necessarily distinct studies, programmes, or systems. Duplicate groups count as one finding.','help'));
  const progress=result.review_counts, progressLine=node('div','','progress-list'); for(const [label,key] of [['Pending','pending'],['Marked verified','verified'],['Disagreement','disagreement'],['Invalid status','invalid']]) append(progressLine,append(node('span'),node('strong',`${progress[key]} `),document.createTextNode(label))); append(parent,progressLine,node('p','Review status is supplied metadata. EvidenceTrail has not verified records marked Verified.','help'));
  table(parent,result.findings,[['severity','Attention'],['row_numbers','Spreadsheet rows'],['record_id','Record ID'],['field','Field'],['message','Finding'],['suggestion','Suggested next step']],'No issues were found by the nine audit checks.');
  const details=node('details','','details-box'); append(details,node('summary','Review evidence status and missing metadata by field'),node('p','Counts retain Not reported, Unclear, Explicitly absent, and Not applicable as separate categories. A missing source locator is flagged for Reported or Explicitly absent.','help'));
  table(details,result.field_summary.map(item=>({...item,locator_coverage:item.source_locator_coverage===null?'Undefined':`${(100*item.source_locator_coverage).toFixed(1)}%`})),[['field','Field'],['records','Records'],['reported','Reported'],['not_reported','Not reported'],['unclear','Unclear'],['explicitly_absent','Explicitly absent'],['not_applicable','Not applicable'],['invalid_evidence_status','Invalid status'],['missing_reported_value','Missing reported value'],['missing_source_locator','Missing locator'],['source_locator_required','Locator required'],['source_locator_provided','Locator provided'],['locator_coverage','Locator coverage']]);
  append(details,node('p','Status counts use all rows in each field. Locator coverage is provided / required, restricted to Reported and Explicitly absent. Other statuses remain separate; no required rows means an undefined rate. A nonblank locator is not verified source support.','help'),button('Download field completeness CSV',()=>download('evidencetrail-field-completeness.csv',csvExport(result.field_summary,['field','records','reported','not_reported','unclear','explicitly_absent','not_applicable','invalid_evidence_status','missing_reported_value','missing_source_locator','source_locator_required','source_locator_provided','source_locator_coverage']))));parent.append(details);
  append(parent,append(node('div','','actions'),button('Download findings CSV',()=>download('evidencetrail-findings.csv',csvExport(result.findings.map(f=>({...f,row_numbers:f.row_numbers.join(', ')})),['code','severity','row_numbers','record_id','field','message','suggestion']))),button('Download audit JSON',()=>jsonDownload('evidencetrail-audit.json',{format:'EvidenceTrail browser audit',format_version:1,generated_at:new Date().toISOString(),provenance:auditProvenance(),interpretation:'These checks concern table structure and review metadata, not source verification.',...result}))));
  append(parent,node('p','The JSON includes findings, counts, and source fingerprints with the column mapping. It does not include the full uploaded table. CSV downloads escape formula-like text for spreadsheet safety.','help'));
}
function renderComparison() {
  const panel=$('compare-panel'); panel.replaceChildren(); const current=state.comparison;
  heading(panel,'1','Choose the two reviewer tables','Records match only when the trimmed report ID and extraction field are complete and unique on both sides.');
  const columns=node('div','','columns'), output=node('div');
  const run=button('Compare reviewers',()=>{output.replaceChildren();try { current.result=compare(applyMapping(current.sources[0].table,current.mappings[0]),applyMapping(current.sources[1].table,current.mappings[1]));renderComparisonResults(output);} catch(error) {clearComparison();notice(output,error.message,true);} focusResults(output);},'primary');
  function updateMapping() {clearComparison();output.replaceChildren();run.disabled=!current.sources.every(Boolean)||!current.mappings.every(complete);}
  for(let index=0;index<2;index++) { const side=node('div','','source-panel'), name=index?'Second reviewer':'First reviewer'; append(side,node('h3',name)); sourceControls(side,'comparison',index,[['Load reviewer demo',index?'reviewer_b':'reviewer_a']],`Upload ${name.toLowerCase()} CSV`); const source=current.sources[index]; if(source) {sourceSummary(side,source);mappingPanel(side,source,current.mappings[index],updateMapping,`${name}: `);} append(columns,side); }
  run.disabled=!current.sources.every(Boolean)||!current.mappings.every(complete);
  append(panel,columns,node('p','Matching ignores outer whitespace, preserves case, and compares values and evidence statuses exactly. Duplicate key groups and their counterparts are excluded; they are never automatically paired.','notice info'),run,output);
  if(current.result) renderComparisonResults(output);
}
function reviewerCell(pair, side) {
  if (pair[side + '_row'] === null) return node('em', 'No row', 'missing');
  const answer = pair[side + '_value'];
  const content = node('span', '', 'review-entry');
  const status = pair[side + '_evidence_status'];
  const locator = pair[side + '_source_locator'];
  append(content,
    answer ? node('span', answer, 'answer') : node('em', 'Blank value', 'missing'),
    node('span', status || 'Blank evidence status', 'entry-detail'),
    node('span', locator ? 'Source: ' + locator : 'No source locator', 'entry-detail'),
  );
  return content;
}

function comparisonCell(pair) {
  const label = {'Left only': 'First only', 'Right only': 'Second only'}[pair.status] || pair.status;
  const style = pair.status === 'Agreement' ? 'tag' : 'tag review';
  const summary = append(node('span', '', 'review-entry'), node('span', label, style));
  if (pair.different_fields) {
    const fields = pair.different_fields.split(', ');
    const reason = fields.length > 1 ? 'Value and evidence status differ' : (fields[0] === 'value' ? 'Values differ' : 'Evidence statuses differ');
    summary.append(node('span', reason, 'entry-detail'));
  }
  if (pair.locator_diff) summary.append(node('span', 'Source locations differ', 'entry-change'));
  return summary;
}

function renderComparisonResults(parent) {
  parent.replaceChildren();parent.className='results';const result=state.comparison.result;
  heading(parent,'2','Review agreements and differences','Agreements match on value and evidence status. Source locations are compared separately. A row missing from both files cannot appear as a difference. Check each report against the fields in your extraction form.');
  const counts=result.summary;metrics(parent,[['Comparable pairs',counts.comparable_pairs],['Agreements',counts.agreements],['Differences',counts.differences],['First only',counts.left_only],['Second only',counts.right_only],['Blocked rows',counts.blocked_rows]]);
  const filter=select([['all','All comparison records'],['differences','Differences only'],['unmatched','Unmatched records'],['locators','Source locator changes']],'all');const filterField=field('Show records',filter);filterField.className+=' filter-field';const pairs=node('div');
  function showPairs() {
    pairs.replaceChildren();
    const rows = result.pairs.filter(pair => {
      switch (filter.value) {
        case 'differences': return pair.status === 'Difference';
        case 'unmatched': return ['Left only', 'Right only'].includes(pair.status);
        case 'locators': return pair.locator_diff;
        default: return true;
      }
    });
    table(pairs, rows, [
      ['field', 'Report and field', pair => append(node('span', '', 'review-entry'),
        node('strong', pair.field), node('span', pair.report_id, 'entry-detail'))],
      ['status', 'Comparison', comparisonCell],
      ['left_value', 'First reviewer', pair => reviewerCell(pair, 'left')],
      ['right_value', 'Second reviewer', pair => reviewerCell(pair, 'right')],
    ], 'No records match this filter.');
  }
  pairs.className = 'comparison-pairs';
  filter.addEventListener('change',showPairs);append(parent,filterField,pairs);showPairs();
  if(result.issues.length) {append(parent,node('h3','Rows excluded from matching'),node('p','Correct incomplete or duplicated keys in the source tables before comparing these records. Blocked rows are not counted as unmatched.','help'));table(parent,result.issues.map(issue=>({...issue,side:issue.side==='left'?'First reviewer':'Second reviewer'})),[['side','Reviewer'],['row_numbers','Spreadsheet rows'],['reason','Reason'],['key','Matching key']]);}
  const provenance=comparisonProvenance();append(parent,append(node('div','','actions'),button('Download comparison CSV',()=>download('evidencetrail-comparison.csv',csvExport(result.pairs,COMPARISON_COLUMNS))),button('Download comparison JSON',()=>jsonDownload('evidencetrail-comparison.json',{format:'EvidenceTrail browser comparison',format_version:1,generated_at:new Date().toISOString(),provenance,interpretation:'Exact agreement is not source verification. Ambiguous keys are excluded.',...result}))));
  const details=node('details','','details-box');details.open=true;
  append(details,node('summary','Pairing coverage and nonblank agreement'),node('p','Coverage counts every submitted row, including rows blocked by a missing or duplicate key. The field rates below count blanks separately.','help'));
  const omissions = node('details', '', 'details-box');
  append(omissions, node('summary', 'Can both reviewers miss the same field?'), node('p', 'Suppose your form asks for setting, year and study design. Both reviewers enter the same setting and year but skip the design. Each file has 2 of 2 rows paired (100%), yet only 2 of the 3 planned fields are present. Check the report before filling the gap.', 'help'));
  details.append(omissions);
  const percent=value=>value===null?'Undefined':`${(100*value).toFixed(1)}%`;
  const coverage = node('figure', '', 'pairing-coverage');
  append(coverage, node('figcaption', 'How many submitted rows could be paired?'));
  for (const side of result.metrics.pairing) {
    const reviewer = side.reviewer === 'left' ? 'First reviewer' : 'Second reviewer';
    const row = node('div', '', 'coverage-row');
    const label = side.input_rows
      ? `${side.matched_rows} of ${side.input_rows} rows paired (${percent(side.coverage_fraction)})`
      : 'No rows submitted';
    append(row, append(node('div', '', 'coverage-label'), node('strong', reviewer), node('span', label)));
    if (side.input_rows) {
      const track = node('div', '', 'coverage-track');
      track.setAttribute('aria-hidden', 'true');
      const filled = node('span');
      filled.style.width = `${side.coverage_fraction * 100}%`;
      append(row, append(track, filled));
    }
    append(row, node('p', `${side.unmatched_rows} unmatched · ${side.blocked_rows} blocked`, 'help'));
    coverage.append(row);
  }
  details.append(coverage);
  table(details,result.metrics.fields.map(item=>({...item,exact_nonblank:`${item.exact_matches_both_nonblank} / ${item.both_nonblank}`,agreement:percent(item.agreement_fraction_both_nonblank)})),[['field','Compared field'],['exact_nonblank','Exact / both nonblank'],['agreement','Nonblank agreement'],['left_blank_only','First blank only'],['right_blank_only','Second blank only'],['both_blank','Both blank']]);
  append(details,node('p','Agreements can include jointly blank cells. A blank value may be appropriate for Not reported or Not applicable. Each field rate is undefined if no pairs have text on both sides. Matching text alone cannot establish accuracy or reviewer reliability.','help'),button('Download comparison metrics JSON',()=>jsonDownload('evidencetrail-comparison-metrics.json',{format:'EvidenceTrail comparison metrics',format_version:1,application_version:APP_VERSION,provenance,interpretation:'Descriptive input coverage and nonblank exact-text agreement; not source verification or reviewer reliability.',metrics:result.metrics})));
  parent.append(details);
  renderDecisions(parent);
}
function renderDecisions(parent) {
  const current=state.comparison, eligible=current.result.pairs.filter(pair=>['Agreement','Difference'].includes(pair.status)&&pair.left_row!==null&&pair.right_row!==null);
  const section=node('section','','results');heading(section,'3','Record a review decision','Document your choice and the reason for it. Original reviewer records stay unchanged; decisions are not automatically marked verified.');
  if(!eligible.length) {notice(section,'No matched pairs are available for a decision. Correct the matching issues first.');parent.append(section);return;}
  const choicePair=select(eligible.map((pair,index)=>[String(index),`${pair.report_id} · ${pair.field} · ${pair.status}`]),'0');append(section,field('Record to review',choicePair));const formHost=node('div'),logHost=node('div');append(section,formHost,logHost);parent.append(section);
  function showForm() {
    formHost.replaceChildren();const pair=eligible[Number(choicePair.value)], form=node('form','','decision-form');
    table(form,[{reviewer:'First reviewer',record_id:pair.left_record_id,value:pair.left_value,evidence_status:pair.left_evidence_status,source_locator:pair.left_source_locator},{reviewer:'Second reviewer',record_id:pair.right_record_id,value:pair.right_value,evidence_status:pair.right_evidence_status,source_locator:pair.right_source_locator}],[['reviewer','Reviewer'],['record_id','Record ID'],['value','Value'],['evidence_status','Evidence status'],['source_locator','Source locator']]);
    const choice=select([['','Choose a decision'],...CHOICES.map(text=>[text,text])]), reviewer=input(), rationale=node('textarea');rationale.className='control';reviewer.required=true;rationale.required=true;choice.required=true;
    const value=input(),evidence=select([['','Choose an evidence status'],...EVIDENCE_STATUSES.map(text=>[text,text])]),locator=input();const custom=node('div');append(custom,field('Different value',value),field('Evidence status for the decision',evidence),field('Source locator for the decision',locator));custom.hidden=true;choice.addEventListener('change',()=>{custom.hidden=choice.value!=='Enter a different value';});
    append(form,field('Decision',choice),custom,append(node('div','','columns'),field('Reviewer name or identifier',reviewer),field('Rationale',rationale,'Required for every decision, including deferral.')),node('p','Reported needs a value and source locator. Explicitly absent needs a source locator. These checks cannot establish source support.','help'));
    const errorHost=node('div'),submit=node('button','Record decision','primary');submit.type='submit';append(form,errorHost,submit);
    form.addEventListener('submit',event=>{event.preventDefault();errorHost.replaceChildren();try {const record=makeDecision(pair,choice.value,reviewer.value,rationale.value,value.value,evidence.value,locator.value);const existing=current.decisions.findIndex(item=>item.decision_key===record.decision_key);if(existing<0) current.decisions.push(record);else current.decisions[existing]=record;notice(errorHost,record.status==='Deferred'?'Deferral recorded in this session.':'Decision recorded in this session.');renderLog(logHost);}catch(error){notice(errorHost,error.message,true);}});
    formHost.append(form);
  }
  choicePair.addEventListener('change',showForm);showForm();renderLog(logHost);
}
function makeDecision(pair,choice,reviewer,rationale,customValue,customEvidence,customLocator) {
  reviewer=reviewer.trim();rationale=rationale.trim();if(!CHOICES.includes(choice)) throw Error('Choose a decision.');if(!reviewer||!rationale) throw Error('Record a reviewer name or identifier and a rationale, including for deferral.');
  let value='',evidence_status='',source_locator='';if(choice==='Enter a different value') [value,evidence_status,source_locator]=[customValue,customEvidence,customLocator].map(text=>text.trim());else if(choice!=='Defer') {const side=choice==='Use first reviewer'?'left':'right';[value,evidence_status,source_locator]=['value','evidence_status','source_locator'].map(key=>pair[`${side}_${key}`]);}
  if(choice!=='Defer') {if(!EVIDENCE_STATUSES.includes(evidence_status)) throw Error('The selected result needs a recognized evidence status.');if(evidence_status==='Reported'&&!value) throw Error('A Reported result needs a value.');if(['Reported','Explicitly absent'].includes(evidence_status)&&!source_locator) throw Error('A Reported or Explicitly absent result needs a source locator.');}
  const provenance=comparisonProvenance(),source_key={report_id:pair.report_id,field:pair.field};return {...pair,source_key:JSON.stringify(source_key),decision_key:JSON.stringify({provenance,source_key}),source_provenance:JSON.stringify(provenance),comparison_status:pair.status,choice,value,evidence_status,source_locator,status:choice==='Defer'?'Deferred':'Decision recorded',reviewer,rationale,decided_at:new Date().toISOString()};
}
function renderLog(parent) {
  parent.replaceChildren();const records=state.comparison.decisions;if(!records.length) {notice(parent,'Your current decisions will appear here, with one decision per matched pair. Download the log before leaving; this page does not save sessions.');return;}
  append(parent,node('h3',`Current decision log · ${records.length} ${records.length===1?'entry':'entries'}`),node('p','One current decision per matched pair. Recording another decision for the same pair replaces the previous entry. Changing either source or its column mapping clears this log.','help'));table(parent,records,[['report_id','Report ID'],['field','Field'],['status','Decision status'],['choice','Choice'],['value','Selected value'],['evidence_status','Evidence status'],['reviewer','Reviewer'],['rationale','Rationale'],['decided_at','Time (UTC)']]);
  append(parent,append(node('div','','actions'),button('Download decision CSV',()=>download('evidencetrail-decisions.csv',csvExport(records))),button('Download decision JSON',()=>jsonDownload('evidencetrail-decisions.json',{format:'EvidenceTrail browser reviewer decisions',format_version:1,generated_at:new Date().toISOString(),provenance:comparisonProvenance(),interpretation:'Recorded reviewer decisions, not source verification. Original reviewer records remain unchanged.',decisions:records}))));
  append(parent,node('p','Exports retain both reviewers’ normalized values, source fingerprints, column mappings, reviewer, rationale, and UTC timestamps. They contain the current decision for each reviewed pair, not an edit history.','help'));
}
function setTab(which) {for(const name of ['audit','compare']) {const active=name===which;$(name+'-tab').setAttribute('aria-selected',String(active));$(name+'-tab').tabIndex=active?0:-1;$(name+'-panel').hidden=!active;}}
for(const name of ['audit','compare']) {$(name+'-tab').addEventListener('click',()=>setTab(name));$(name+'-tab').addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const next=event.key==='Home'?'audit':event.key==='End'?'compare':name==='audit'?'compare':'audit';setTab(next);$(next+'-tab').focus();}});}
$('clear-session').addEventListener('click',()=>{state.audit={source:null,mapping:{},result:null};state.comparison={sources:[null,null],mappings:[{},{}],result:null,decisions:[]};renderAudit();renderComparison();$('session-status').textContent='Session cleared. Files, mappings, results, and decisions have been removed from this page.';});
renderAudit();renderComparison();
try {
  await loadInitialExamples(state, async () => {
    const response = await fetch('./web-examples.json');
    if (!response.ok) throw Error('The examples could not be loaded. You can still open a CSV.');
    examples = await response.json();
  }, loadSample);
  renderAudit();
  renderComparison();
} catch (error) {
  notice($('audit-panel'), error.message || 'The examples could not be loaded. You can still open a CSV.', true);
}
