import Link from 'next/link';

export default function ThanksPage() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
      <div className="mb-8">
        {/* Simple friendly illustration or icon could go here */}
        <div className="text-6xl mb-4">✨</div>
      </div>
      
      <h1 className="text-2xl font-bold text-gray-800 mb-4">
        アイデアを記録しました！
      </h1>
      
      <p className="text-gray-600 mb-8 leading-relaxed">
        お話してくれてありがとう。<br/>
        あなたの素敵なアイデアは、しっかりとふむふむ君がメモしました。<br/>
        これからの形になるのが楽しみですね！
      </p>
      
      <Link 
        href="/" 
        className="px-6 py-3 bg-white text-gray-600 rounded-full font-bold shadow-md hover:shadow-lg active:scale-95 transition-all border border-gray-100"
      >
        またお話しする
      </Link>
    </div>
  );
}
