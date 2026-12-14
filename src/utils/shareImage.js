export async function downloadShareImage(result) {
  await document.fonts.ready
  const canvas=document.createElement('canvas')
  canvas.width=720;canvas.height=1200
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#F6F0E4';ctx.fillRect(0,0,720,1200)
  const background=new Image()
  background.src='/assets/share-background.svg'
  await background.decode()
  ctx.drawImage(background,0,0,720,1200)
  ctx.fillStyle='#A43D32';ctx.fillRect(48,72,12,66)
  ctx.fillStyle='#242821';ctx.font='700 34px "Noto Sans KR"';ctx.textAlign='left';ctx.fillText('모두의 팔자',78,111)
  ctx.font='400 20px "Noto Sans KR"';ctx.fillText('아이고내팔자야',80,145)
  ctx.fillStyle='#A43D32';ctx.font='700 23px "Noto Sans KR"';ctx.textAlign='center';ctx.fillText(`${result.nickname}님의 여덟 글자`,360,343)
  ctx.fillStyle='#242821';ctx.font='700 45px "Noto Serif KR"'
  wrap(result.title,360,417,600,58)
  result.pillars.forEach((pillar,i)=>{
    const x=84+i*144
    ctx.fillStyle='#FFFCF5';ctx.fillRect(x,540,126,190)
    ctx.strokeStyle='#9A8871';ctx.lineWidth=2;ctx.strokeRect(x,540,126,190)
    ctx.fillStyle='#242821';ctx.font='600 58px "Noto Serif KR"';ctx.fillText(pillar.stem?.hanja||'—',x+63,616);ctx.fillText(pillar.branch?.hanja||'—',x+63,692)
  })
  ctx.font='700 29px "Noto Sans KR"';ctx.fillStyle='#242821';wrap(result.yearSummary,360,820,580,48)
  ctx.fillStyle='#A43D32';ctx.fillRect(60,1076,600,2)
  ctx.textAlign='left';ctx.font='400 22px "Noto Sans KR"';ctx.fillText('내 팔자는 어떨까?',62,1125)
  ctx.textAlign='right';ctx.font='700 22px "Noto Sans KR"';ctx.fillText('모두의 팔자',658,1125)
  function wrap(value,x,y,maxWidth,lineHeight){let line='';for(const ch of value){if(ctx.measureText(line+ch).width>maxWidth){ctx.fillText(line,x,y);y+=lineHeight;line=''}line+=ch}if(line)ctx.fillText(line,x,y)}
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  const link=document.createElement('a');const url=URL.createObjectURL(blob);link.href=url;link.download='modu-palja-share.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
