import Link from 'next/link';

export default function ThanksPage() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in-95 duration-700">
      <div className="mb-8">
        <div className="text-6xl mb-4 animate-bounce delay-700">✨</div>
      </div>
      
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        アイデアを記録しました！
      </h1>
      
      <p className="text-gray-600 mb-10 leading-relaxed font-medium">
        あなたの素敵なアイデアは、<br/>
        しっかりとふむふむ君がメモしました。<br/>
        もしかすると、これがカタチになる日がくるかも！？
      </p>
      
      <div className="flex flex-col gap-4 w-full max-w-xs">
          <Link 
            href="/" 
            className="w-full py-4 bg-blue-500 text-white rounded-full font-bold shadow-lg hover:bg-blue-600 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            💬 新しくチャットを始める
          </Link>
          
          <a
            href="https://mykanban.hitokoto.tech/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-4 bg-white text-gray-600 rounded-full font-bold shadow-md hover:shadow-lg active:scale-95 transition-all border border-gray-100 flex items-center justify-center gap-2"
          >
            🔙 MyKanbanに戻る
          </a>
      </div>
    </div>
  );
}
