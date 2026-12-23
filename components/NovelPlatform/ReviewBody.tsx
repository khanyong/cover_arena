import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import {normalizeDisplayMath,remarkEquationCommentary} from '../../shared/lib/equationCommentary';

export default function Body({texts,language}:{texts:string[];language?:'ko'|'en'}){
 return <div lang={language} className={`novel-math-prose prose max-w-none break-words ${language==='ko'?'break-keep':''}`}>
  {texts.map((text,i)=>(
   <div key={i} data-review-block data-review-source={text} className="mb-[1.1em] last:mb-0">
    {/^\d+\.$/.test(text.trim())
     ? <p>{text}</p>
     : <ReactMarkdown remarkPlugins={[remarkMath,remarkEquationCommentary]} rehypePlugins={[rehypeKatex]}>{normalizeDisplayMath(text)}</ReactMarkdown>}
   </div>
  ))}
 </div>;
}
