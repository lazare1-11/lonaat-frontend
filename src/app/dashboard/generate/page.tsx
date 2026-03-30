"use client";

import { useState, useEffect } from "react";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/apiClient";
import { useRouter } from "next/navigation";
import SocialDistribution from "@/components/SocialDistribution";

export default function GeneratePage() {
  useAuthGuard();
  const router = useRouter();

  const [prompt, setPrompt] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [batchCount, setBatchCount] = useState(1);
  const [batchOutputs, setBatchOutputs] = useState<string[]>([]);
  const [batchLoading, setBatchLoading] = useState(false);
  const [contentType, setContentType] = useState("tiktok");
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [showMonetization, setShowMonetization] = useState(false);
  const [parsedContent, setParsedContent] = useState<any>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await apiClient("/api/products/list?active=true", { method: "GET" });
      if (response && response.success) {
        setProducts(response.products);
        console.log("✅ Loaded", response.products.length, "products");
      }
    } catch (error) {
      console.error("❌ Failed to load products:", error);
    }
  };

  const templates = [
    {
      id: "tiktok",
      name: "TikTok Viral Script",
      icon: "🎵",
      type: "tiktok",
      prompt: "Write a viral TikTok script for promoting an affiliate product. Include a hook in the first 3 seconds, engaging content, and a strong call-to-action. Make it energetic and trendy."
    },
    {
      id: "ad",
      name: "Affiliate Ad Copy",
      icon: "💰",
      type: "ad",
      prompt: "Create a compelling affiliate product advertisement that highlights benefits, creates urgency, and drives conversions. Include emotional triggers and a clear call-to-action."
    },
    {
      id: "youtube",
      name: "YouTube Hook",
      icon: "📺",
      type: "youtube",
      prompt: "Write 5 attention-grabbing YouTube video hooks that make viewers want to watch the entire video. Make them curiosity-driven and click-worthy."
    },
    {
      id: "story",
      name: "Storytelling Script",
      icon: "🔥",
      type: "story",
      prompt: "Create a viral story format for social media that builds suspense, includes a plot twist, and keeps readers engaged until the end. Make it shareable and relatable."
    }
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      alert("Please enter a prompt");
      return;
    }

    setLoading(true);
    setOutput("");

    try {
      console.log("🤖 Generating content with prompt:", prompt);
      console.log("💰 Product ID:", selectedProduct || "none");

      // Use monetized endpoint if product selected
      const endpoint = selectedProduct ? "/ai/generate-monetized" : "/ai/generate";
      const requestBody = selectedProduct 
        ? { prompt, productId: selectedProduct, templateType: contentType }
        : { productTitle: "Sample Product", productDescription: prompt, platform: "tiktok" };

      const response = await apiClient(endpoint, {
        method: "POST",
        body: JSON.stringify(requestBody)
      });

      if (response && response.success && response.data) {
        const { hooks, script, caption, hashtags, cta, affiliateLink, productName } = response.data;
        
        let formattedOutput = `
🎯 HOOKS:
${hooks.map((hook: string, i: number) => `${i + 1}. ${hook}`).join('\n')}

📝 SCRIPT:
${script}

✍️ CAPTION:
${caption}

#️⃣ HASHTAGS:
${hashtags.join(' ')}`;

        // Add monetization info if present
        if (cta && affiliateLink) {
          formattedOutput += `

💰 MONETIZATION:
CTA: ${cta}
Product: ${productName}
Link: ${affiliateLink}`;
        }

        formattedOutput = formattedOutput.trim();

        setOutput(formattedOutput);
        
        // Parse and store content for Social Distribution
        setParsedContent({
          hook: hooks && hooks.length > 0 ? hooks[0] : script.substring(0, 100),
          script: script,
          cta: cta || null,
          hashtags: hashtags || [],
          product: productName && affiliateLink ? { name: productName, link: affiliateLink } : null
        });
        
        console.log("✅ Content generated successfully", response.monetized ? "(monetized)" : "");
        
        // Auto-save to database
        await saveContent(prompt, formattedOutput, contentType);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error: any) {
      console.error("❌ Generation failed:", error);
      alert("Failed to generate content. Please try again.");
      setOutput("Error: " + (error.message || "Generation failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;

    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      console.log("✅ Content copied to clipboard");
    } catch (error) {
      console.error("❌ Copy failed:", error);
      alert("Failed to copy to clipboard");
    }
  };

  const handleTemplateSelect = (template: any) => {
    setPrompt(template.prompt);
    setContentType(template.type);
    setSelectedTemplate(template.id);
    console.log("📋 Template loaded:", template.name);
  };

  const saveContent = async (promptText: string, resultText: string, type: string) => {
    try {
      console.log("💾 Auto-saving content...");
      const response = await apiClient("/content/save", {
        method: "POST",
        body: JSON.stringify({
          prompt: promptText,
          result: resultText,
          type: type
        })
      });

      if (response && response.success) {
        console.log("✅ Content auto-saved:", response.contentId);
      }
    } catch (error) {
      console.error("❌ Auto-save failed:", error);
      // Don't show error to user - silent auto-save
    }
  };

  const handleBatchGenerate = async () => {
    if (!prompt.trim()) {
      alert("Please enter a prompt");
      return;
    }

    if (batchCount < 1 || batchCount > 10) {
      alert("Batch count must be between 1 and 10");
      return;
    }

    setBatchLoading(true);
    setBatchOutputs([]);

    try {
      console.log("🔄 Starting batch generation:", batchCount, "outputs");
      
      // Use batch monetized endpoint if available
      if (selectedProduct) {
        const response = await apiClient("/ai/batch-monetized", {
          method: "POST",
          body: JSON.stringify({
            prompt,
            productId: selectedProduct,
            count: batchCount
          })
        });

        if (response && response.success && response.variations) {
          const outputs = response.variations.map((v: any, i: number) => {
            let output = `
🎯 HOOKS:
${v.hooks.map((hook: string, idx: number) => `${idx + 1}. ${hook}`).join('\n')}

📝 SCRIPT:
${v.script}

✍️ CAPTION:
${v.caption}

#️⃣ HASHTAGS:
${v.hashtags.join(' ')}`;

            if (v.cta && v.affiliateLink) {
              output += `

💰 MONETIZATION:
CTA: ${v.cta}
Link: ${v.affiliateLink}`;
            }

            return output.trim();
          });

          setBatchOutputs(outputs);
          
          // Auto-save all
          for (const output of outputs) {
            await saveContent(prompt, output, contentType);
          }

          console.log("✅ Batch generation complete (monetized):", outputs.length, "outputs");
          alert(`✅ Generated ${outputs.length} monetized variations!`);
        }
      } else {
        // Original batch logic for non-monetized
        const outputs: string[] = [];

        for (let i = 0; i < batchCount; i++) {
          console.log(`🤖 Generating ${i + 1}/${batchCount}...`);
          
          const response = await apiClient("/ai/generate", {
            method: "POST",
            body: JSON.stringify({
              productTitle: `Sample Product ${i + 1}`,
              productDescription: prompt,
              platform: "tiktok"
            })
          });

          if (response && response.success && response.data) {
            const { hooks, script, caption, hashtags } = response.data;
            
            const formattedOutput = `
🎯 HOOKS:
${hooks.map((hook: string, idx: number) => `${idx + 1}. ${hook}`).join('\n')}

📝 SCRIPT:
${script}

✍️ CAPTION:
${caption}

#️⃣ HASHTAGS:
${hashtags.join(' ')}
          `.trim();

            outputs.push(formattedOutput);
            
            // Auto-save each generated content
            await saveContent(prompt, formattedOutput, contentType);
          }

          setBatchOutputs(outputs);
          console.log("✅ Batch generation complete:", outputs.length, "outputs");
          alert(`✅ Generated ${outputs.length} variations!`);
        }
      }

    } catch (error: any) {
      console.error("❌ Batch generation failed:", error);
      alert("Batch generation failed. Please try again.");
    } finally {
      setBatchLoading(false);
    }
  };

  const copyAllBatch = async () => {
    const allText = batchOutputs.join("\n\n=== VARIATION ===\n\n");
    try {
      await navigator.clipboard.writeText(allText);
      alert("✅ All variations copied!");
    } catch (error) {
      alert("Failed to copy");
    }
  };

  const exportBatchAsText = () => {
    const text = batchOutputs.map((output, i) => `
=== VARIATION ${i + 1} ===

${output}
`).join("\n---\n");
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `batch-content-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🤖 AI Content Generator
          </h1>
          <p className="text-gray-600">
            Generate viral content in 1 click with AI-powered prompts
          </p>
        </div>

        {/* Template Selection */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">
              📋 Content Templates
            </h2>
            <button
              onClick={() => router.push('/dashboard/history')}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-sm flex items-center gap-2"
            >
              📚 View History
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {templates.map((template) => (
              <button
                key={template.id}
                onClick={() => handleTemplateSelect(template)}
                className={`font-semibold py-4 px-6 rounded-lg shadow-md transition-all duration-200 transform hover:scale-105 flex flex-col items-center gap-2 ${
                  selectedTemplate === template.id
                    ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white ring-4 ring-purple-300"
                    : "bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white"
                }`}
              >
                <span className="text-3xl">{template.icon}</span>
                <span className="text-sm">{template.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Product Selection & Monetization */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            💰 Monetization (Optional)
          </h2>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Product to Promote
              </label>
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
              >
                <option value="">No Product (Regular Content)</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} - {product.category}
                  </option>
                ))}
              </select>
              {selectedProduct && (
                <p className="text-xs text-green-600 mt-1">
                  ✅ Content will include CTA and affiliate link automatically
                </p>
              )}
            </div>
            <button
              onClick={() => router.push('/dashboard/products')}
              className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors text-sm whitespace-nowrap"
            >
              + Add Product
            </button>
          </div>
        </div>

        {/* Batch Generation Controls */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            🔄 Batch Generation
          </h2>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Variations (1-10)
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={batchCount}
                onChange={(e) => setBatchCount(Number(e.target.value))}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
              />
            </div>
            <button
              onClick={handleBatchGenerate}
              disabled={batchLoading || !prompt.trim()}
              className={`px-6 py-3 rounded-lg font-semibold text-white shadow-lg transition-all duration-200 ${
                batchLoading || !prompt.trim()
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 transform hover:scale-105"
              }`}
            >
              {batchLoading ? "Generating..." : `🔄 Generate ${batchCount} Variations`}
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              📝 Your Prompt
            </h2>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter your prompt here or click a preset above..."
              className="w-full h-64 p-4 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none resize-none font-mono text-sm"
              disabled={loading}
            />
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-gray-500">
                {prompt.length} characters
              </span>
              <button
                onClick={handleGenerate}
                disabled={loading || !prompt.trim()}
                className={`px-8 py-3 rounded-lg font-semibold text-white shadow-lg transition-all duration-200 ${
                  loading || !prompt.trim()
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 transform hover:scale-105"
                }`}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Generating...
                  </span>
                ) : (
                  "🚀 Generate Content"
                )}
              </button>
            </div>
          </div>

          {/* Output Section */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800">
                ✨ Generated Content
              </h2>
              {output && (
                <button
                  onClick={handleCopy}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                    copied
                      ? "bg-green-500 text-white"
                      : "bg-blue-500 hover:bg-blue-600 text-white"
                  }`}
                >
                  {copied ? "✅ Copied!" : "📋 Copy"}
                </button>
              )}
            </div>
            <div className="w-full h-64 p-4 border-2 border-gray-300 rounded-lg bg-gray-50 overflow-y-auto">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <svg
                    className="animate-spin h-12 w-12 mb-4 text-purple-500"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <p className="text-lg font-semibold">Generating content...</p>
                  <p className="text-sm">This may take a few seconds</p>
                </div>
              ) : output ? (
                <pre className="whitespace-pre-wrap font-mono text-sm text-gray-800">
                  {output}
                </pre>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <svg
                    className="w-16 h-16 mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <p className="text-lg font-semibold">No content yet</p>
                  <p className="text-sm">
                    Enter a prompt and click Generate to see results
                  </p>
                </div>
              )}
            </div>
            {output && (
              <div className="mt-4 text-sm text-gray-500">
                ✅ Content ready to copy and use
              </div>
            )}
          </div>

          {/* Social Distribution - Platform Copy Buttons */}
          {parsedContent && (
            <div className="bg-white rounded-lg shadow-lg p-6 mt-6">
              <SocialDistribution content={parsedContent} />
            </div>
          )}
        </div>

        {/* Batch Results */}
        {batchOutputs.length > 0 && (
          <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800">
                🎯 Batch Results ({batchOutputs.length} Variations)
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={copyAllBatch}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  📋 Copy All
                </button>
                <button
                  onClick={exportBatchAsText}
                  className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  💾 Export .txt
                </button>
              </div>
            </div>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {batchOutputs.map((output, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4 border-2 border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-700">Variation {index + 1}</span>
                    <button
                      onClick={() => navigator.clipboard.writeText(output)}
                      className="px-3 py-1 bg-purple-500 hover:bg-purple-600 text-white rounded text-sm"
                    >
                      Copy
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap font-mono text-sm text-gray-800">{output}</pre>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tips Section */}
        <div className="mt-6 bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">
            💡 Pro Tips
          </h3>
          <ul className="space-y-2 text-blue-800">
            <li className="flex items-start gap-2">
              <span className="text-blue-500 font-bold">•</span>
              <span>Select a template to get started quickly with proven formats</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 font-bold">•</span>
              <span>Use batch generation to create multiple variations and pick the best</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 font-bold">•</span>
              <span>All content is auto-saved to your history for easy access later</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 font-bold">•</span>
              <span>Export batch results as .txt files for offline use</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
