"use client";

import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";
import { Copy, RefreshCw } from "lucide-react";

// Data type
interface Log {
  id: string;
  user_summary: string;
  timestamp: string;
  status: string;
  generated_prompt?: string;
}

export default function AdminPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock Fetch -> Real Fetch
  const fetchLogs = async () => {
    setLoading(true);
    try {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        
        // Map Supabase data to Log interface
        const mappedLogs = (data || []).map((item: { id: string; user_summary: string; created_at: string; generated_prompt: string }) => ({
            id: item.id,
            user_summary: item.user_summary,
            timestamp: new Date(item.created_at).toLocaleString('ja-JP'),
            status: "Completed", // implicit
            generated_prompt: item.generated_prompt // for details view
        }));
        
        setLogs(mappedLogs);
    } catch (e) {
        console.error("Fetch Error:", e);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const [selectedLog, setSelectedLog] = useState<Log | null>(null);

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans text-gray-800">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold flex items-center gap-2">
                📊 管理ダッシュボード
            </h1>
            <button 
                onClick={fetchLogs}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                title="更新"
            >
                <RefreshCw size={20} />
            </button>
        </header>

        {/* Status Banner - Conditional */}
        {logs.length === 0 && loading === false && (
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-8">
                <div className="flex">
                    <div className="ml-3">
                        <p className="text-sm text-yellow-700">
                            <strong>システムステータス:</strong> ログが見つかりません。
                            データベースのテーブル作成（SQL実行）がまだの場合は行ってください。
                        </p>
                    </div>
                </div>
            </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-gray-50 text-gray-500 text-sm border-b border-gray-200">
                        <th className="p-4 font-medium">日時</th>
                        <th className="p-4 font-medium">アイデア要約</th>
                        <th className="p-4 font-medium">ステータス</th>
                        <th className="p-4 font-medium">操作</th>
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan={4} className="p-8 text-center text-gray-400">読み込み中...</td>
                        </tr>
                    ) : logs.map((log) => (
                        <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="p-4 text-sm text-gray-500">{log.timestamp}</td>
                            <td className="p-4 font-bold text-gray-800">{log.user_summary}</td>
                            <td className="p-4">
                                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                                    完了
                                </span>
                            </td>
                            <td className="p-4">
                                <button 
                                    onClick={() => setSelectedLog(log)}
                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                                >
                                    <Copy size={16} /> 詳細を見る
                                </button>
                            </td>
                        </tr>
                    ))}
                    {!loading && logs.length === 0 && (
                        <tr>
                            <td colSpan={4} className="p-8 text-center text-gray-400">データがありません。</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>

      {/* Details Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedLog(null)}>
            <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b sticky top-0 bg-white flex justify-between items-center">
                    <h2 className="text-xl font-bold">プロジェクト詳細</h2>
                    <button onClick={() => setSelectedLog(null)} className="text-gray-400 hover:text-gray-600">✕</button>
                </div>
                <div className="p-8 space-y-8">
                    <section>
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">ユーザーのアイデア要約</h3>
                        <div className="p-4 bg-gray-50 rounded-lg text-lg font-medium leading-relaxed">
                            {selectedLog.user_summary}
                        </div>
                    </section>
                    
                    <section>
                         <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2 flex justify-between items-center">
                            生成されたプロンプト (Antigravity用)
                            <button 
                                onClick={() => navigator.clipboard.writeText(selectedLog.generated_prompt || "")}
                                className="text-blue-600 text-xs normal-case font-normal hover:underline"
                            >
                                コピーする
                            </button>
                         </h3>
                        <pre className="p-4 bg-slate-800 text-slate-200 rounded-lg overflow-x-auto text-sm font-mono whitespace-pre-wrap leading-relaxed">
                            {selectedLog.generated_prompt || "プロンプトデータがありません"}
                        </pre>
                    </section>

                    <section className="text-xs text-gray-400 border-t pt-4">
                        ID: {selectedLog.id} <br/>
                        Created: {selectedLog.timestamp}
                    </section>
                </div>
                <div className="p-4 border-t bg-gray-50 flex justify-end">
                    <button 
                        onClick={() => setSelectedLog(null)}
                        className="px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition"
                    >
                        閉じる
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}
