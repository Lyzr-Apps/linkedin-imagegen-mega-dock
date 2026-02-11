'use client'

import { useState, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2, Send, Copy, Download, RefreshCw, Edit3, Sparkles, Check } from 'lucide-react'

const AGENT_ID = '698bdec8f0601df65d51cb3e'

// Theme colors - Sunset theme with exact HSL values
const THEME_VARS = {
  '--background': '30 40% 98%',
  '--foreground': '20 40% 10%',
  '--card': '30 40% 96%',
  '--card-foreground': '20 40% 10%',
  '--popover': '30 40% 96%',
  '--popover-foreground': '20 40% 10%',
  '--primary': '24 95% 53%',
  '--primary-foreground': '30 40% 98%',
  '--secondary': '30 35% 92%',
  '--secondary-foreground': '20 40% 10%',
  '--muted': '30 30% 90%',
  '--muted-foreground': '20 25% 45%',
  '--accent': '12 80% 50%',
  '--accent-foreground': '30 40% 98%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '30 40% 98%',
  '--border': '30 35% 88%',
  '--input': '30 30% 80%',
  '--ring': '24 95% 53%',
  '--radius': '0.875rem'
} as React.CSSProperties

const TONE_OPTIONS = ['Professional', 'Casual', 'Inspirational', 'Thought Leadership']

interface GeneratedContent {
  postText: string
  imageUrl: string
  imageDescription: string
}

export default function Home() {
  const [topic, setTopic] = useState('')
  const [tone, setTone] = useState('Professional')
  const [context, setContext] = useState('')
  const [loading, setLoading] = useState(false)
  const [generated, setGenerated] = useState<GeneratedContent | null>(null)
  const [editedText, setEditedText] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [useSampleData, setUseSampleData] = useState(false)
  const [regeneratingText, setRegeneratingText] = useState(false)
  const [regeneratingImage, setRegeneratingImage] = useState(false)

  // Sample data effect
  useEffect(() => {
    if (useSampleData) {
      setTopic('5 lessons I learned from failing my first startup')
      setTone('Casual')
      setContext('Make it authentic and relatable, focus on practical takeaways')

      // Show sample generated content
      setGenerated({
        postText: "🚨 I failed my first startup. Here are 5 lessons I wish I knew earlier.\n\n-\n\nFounders rarely talk about failure.\n\nYet mine taught me more than any book, podcast, or MBA.\n\nHere are the 5 lessons that stayed with me:\n\n1️⃣ Validate before you build.\nI spent months perfecting a product nobody wanted. Customer discovery might seem slow, but it's non-negotiable.\n\n2️⃣ Team fit > impressive resumes.\nBrilliance is useless unless it's backed by chemistry, grit, and shared vision. One misaligned co-founder can derail everything.\n\n3️⃣ Cash doesn't solve vision problems.\nRaising money won't fix a flawed product or unclear value prop. Get the fundamentals right first.\n\n4️⃣ Burnout is not a badge of honor.\nRunning on empty led to bad decisions, health scares, and, ultimately, a failed company. Build sustainable work habits early.\n\n5️⃣ Your network is your safety net.\nThe support, advice, and unexpected opportunities from my connections carried me further than any pitch deck.\n\n💡 Failure wasn't the end—it was my launchpad.\n\nWhat did YOUR biggest failure teach you?\nLet's learn from each other👇\n\n#startups #entrepreneurship #failure #leadership #lessonslearned",
        imageUrl: 'https://url-shortner.studio.lyzr.ai/4d0a9597',
        imageDescription: 'Startup founder reflecting before a whiteboard of failed ideas – casual, empathetic, slightly inspirational, LinkedIn-ready office scene'
      })
    } else {
      setTopic('')
      setTone('Professional')
      setContext('')
      setGenerated(null)
      setEditedText('')
      setIsEditing(false)
    }
  }, [useSampleData])

  const handleGenerate = async () => {
    if (!topic.trim()) return

    setLoading(true)
    setImageError(false)

    try {
      const message = `Topic: ${topic}\nTone: ${tone}${context ? `\nContext: ${context}` : ''}`
      const result = await callAIAgent(message, AGENT_ID)

      if (result.success) {
        // Extract post text (raw_text) and image data (module_outputs at top level)
        const postText = result?.response?.raw_text ?? ''
        const imageData = result?.module_outputs?.artifact_files
        const imageUrl = imageData?.image_url ?? ''
        const imageDescription = imageData?.image_description ?? ''

        // Clean the post text - remove image markdown reference
        const cleanedText = postText.replace(/!\[.*?\]\(.*?\)/g, '').trim()

        setGenerated({
          postText: cleanedText,
          imageUrl,
          imageDescription
        })
        setEditedText(cleanedText)
      }
    } catch (error) {
      console.error('Generation failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRegenerateText = async () => {
    if (!topic.trim()) return

    setRegeneratingText(true)

    try {
      const message = `Topic: ${topic}\nTone: ${tone}${context ? `\nContext: ${context}` : ''}\nGenerate a new variation.`
      const result = await callAIAgent(message, AGENT_ID)

      if (result.success) {
        const postText = result?.response?.raw_text ?? ''
        const cleanedText = postText.replace(/!\[.*?\]\(.*?\)/g, '').trim()

        setGenerated(prev => prev ? { ...prev, postText: cleanedText } : null)
        setEditedText(cleanedText)
        setIsEditing(false)
      }
    } catch (error) {
      console.error('Text regeneration failed:', error)
    } finally {
      setRegeneratingText(false)
    }
  }

  const handleRegenerateImage = async () => {
    if (!topic.trim()) return

    setRegeneratingImage(true)
    setImageError(false)

    try {
      const message = `Topic: ${topic}\nTone: ${tone}\nGenerate a new image variation.`
      const result = await callAIAgent(message, AGENT_ID)

      if (result.success) {
        const imageData = result?.module_outputs?.artifact_files
        const imageUrl = imageData?.image_url ?? ''
        const imageDescription = imageData?.image_description ?? ''

        setGenerated(prev => prev ? { ...prev, imageUrl, imageDescription } : null)
      }
    } catch (error) {
      console.error('Image regeneration failed:', error)
    } finally {
      setRegeneratingImage(false)
    }
  }

  const handleCopy = async () => {
    const textToCopy = isEditing ? editedText : (generated?.postText ?? '')
    await copyToClipboard(textToCopy)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownloadImage = () => {
    if (!generated?.imageUrl) return

    const link = document.createElement('a')
    link.href = generated.imageUrl
    link.download = 'linkedin-post-image.jpg'
    link.target = '_blank'
    link.click()
  }

  const handleStartOver = () => {
    setGenerated(null)
    setEditedText('')
    setIsEditing(false)
    setCopied(false)
    setImageError(false)
    if (!useSampleData) {
      setTopic('')
      setContext('')
    }
  }

  const getCharacterCount = () => {
    const text = isEditing ? editedText : (generated?.postText ?? '')
    return text.length
  }

  const renderPostText = (text: string) => {
    return (
      <div className="space-y-2">
        {text.split('\n').map((line, i) => {
          // Highlight hashtags
          if (line.includes('#')) {
            const parts = line.split(/(#\w+)/g)
            return (
              <p key={i} className="text-sm leading-relaxed tracking-tight">
                {parts.map((part, j) =>
                  part.startsWith('#') ? (
                    <span key={j} className="text-primary font-medium">{part}</span>
                  ) : (
                    <span key={j}>{part}</span>
                  )
                )}
              </p>
            )
          }

          if (!line.trim()) return <div key={i} className="h-2" />

          return (
            <p key={i} className="text-sm leading-relaxed tracking-tight">
              {line}
            </p>
          )
        })}
      </div>
    )
  }

  return (
    <div style={THEME_VARS} className="min-h-screen bg-gradient-to-br from-[hsl(30,50%,97%)] via-[hsl(20,45%,95%)] to-[hsl(40,40%,96%)] text-foreground">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">LinkedIn Post Generator</h1>
              <p className="text-sm text-muted-foreground">Create engaging posts with AI-generated visuals</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <span className="text-muted-foreground">Sample Data</span>
              <div
                className={`relative w-11 h-6 rounded-full transition-colors ${useSampleData ? 'bg-primary' : 'bg-muted'}`}
                onClick={() => setUseSampleData(!useSampleData)}
              >
                <div className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform ${useSampleData ? 'translate-x-5' : 'translate-x-0'}`} />
              </div>
            </label>
          </div>
        </div>

        {/* Input Card */}
        {!generated && (
          <Card className="mb-8 bg-card/75 backdrop-blur-md border-white/20 shadow-xl">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">What's your post about?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Textarea
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="What do you want to post about? (e.g., 5 lessons from my first startup failure)"
                  className="min-h-[120px] resize-none bg-background/50 border-border/50 focus:ring-2 focus:ring-primary/20"
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground mt-2">{topic.length}/500 characters</p>
              </div>

              <div>
                <label className="text-sm font-medium mb-3 block">Tone</label>
                <div className="flex flex-wrap gap-2">
                  {TONE_OPTIONS.map((option) => (
                    <button
                      key={option}
                      onClick={() => setTone(option)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        tone === option
                          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                          : 'bg-secondary hover:bg-secondary/80 text-secondary-foreground'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Additional Context (Optional)</label>
                <Input
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="Any specific details or style preferences?"
                  className="bg-background/50 border-border/50"
                />
              </div>

              <Button
                onClick={handleGenerate}
                disabled={!topic.trim() || loading}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 h-12 text-base font-semibold"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generating your post...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" />
                    Generate Post
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-card/75 backdrop-blur-md border-white/20 shadow-xl">
              <CardHeader>
                <div className="h-6 w-32 bg-muted animate-pulse rounded" />
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-4 bg-muted animate-pulse rounded w-full" />
                  <div className="h-4 bg-muted animate-pulse rounded w-5/6" />
                  <div className="h-4 bg-muted animate-pulse rounded w-4/6" />
                  <div className="h-4 bg-muted animate-pulse rounded w-full" />
                  <div className="h-4 bg-muted animate-pulse rounded w-3/6" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/75 backdrop-blur-md border-white/20 shadow-xl">
              <CardHeader>
                <div className="h-6 w-32 bg-muted animate-pulse rounded" />
              </CardHeader>
              <CardContent>
                <div className="aspect-video bg-muted animate-pulse rounded-lg" />
              </CardContent>
            </Card>
          </div>
        )}

        {/* Generated Content */}
        {generated && !loading && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Post Preview */}
              <Card className="bg-card/75 backdrop-blur-md border-white/20 shadow-xl">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <CardTitle className="text-lg font-semibold">Your Post</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {getCharacterCount()} chars
                    </Badge>
                    {getCharacterCount() > 3000 && (
                      <Badge variant="destructive" className="text-xs">
                        LinkedIn limit: 3000
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px] pr-4">
                    {isEditing ? (
                      <Textarea
                        value={editedText}
                        onChange={(e) => setEditedText(e.target.value)}
                        className="min-h-[380px] font-sans text-sm leading-relaxed resize-none bg-background/50 border-border/50"
                      />
                    ) : (
                      <div className="prose prose-sm max-w-none">
                        {renderPostText(generated.postText)}
                      </div>
                    )}
                  </ScrollArea>

                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border/50">
                    <Button
                      onClick={() => {
                        if (isEditing) {
                          setGenerated(prev => prev ? { ...prev, postText: editedText } : null)
                        }
                        setIsEditing(!isEditing)
                      }}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <Edit3 className="w-4 h-4 mr-2" />
                      {isEditing ? 'Save' : 'Edit'}
                    </Button>

                    <Button
                      onClick={handleCopy}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 mr-2" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 mr-2" />
                          Copy
                        </>
                      )}
                    </Button>

                    <Button
                      onClick={handleRegenerateText}
                      disabled={regeneratingText}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      {regeneratingText ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4 mr-2" />
                      )}
                      Regenerate
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Image Preview */}
              <Card className="bg-card/75 backdrop-blur-md border-white/20 shadow-xl">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <CardTitle className="text-lg font-semibold">Post Visual</CardTitle>
                  <Badge variant="secondary" className="text-xs">16:9</Badge>
                </CardHeader>
                <CardContent>
                  <div className="aspect-video rounded-lg overflow-hidden border border-border/50 bg-muted mb-4 group">
                    {generated.imageUrl && !imageError ? (
                      <img
                        src={generated.imageUrl}
                        alt={generated.imageDescription || 'Generated LinkedIn post visual'}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        onError={() => setImageError(true)}
                      />
                    ) : regeneratingImage ? (
                      <div className="w-full h-full flex items-center justify-center">
                        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                      </div>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <p className="text-sm">Image failed to load</p>
                      </div>
                    )}
                  </div>

                  {generated.imageDescription && (
                    <p className="text-xs text-muted-foreground mb-4 italic">
                      {generated.imageDescription}
                    </p>
                  )}

                  <div className="flex items-center gap-2">
                    <Button
                      onClick={handleDownloadImage}
                      disabled={!generated.imageUrl || imageError}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>

                    <Button
                      onClick={handleRegenerateImage}
                      disabled={regeneratingImage}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      {regeneratingImage ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4 mr-2" />
                      )}
                      Regenerate
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Action Bar */}
            <div className="flex justify-center">
              <Button
                onClick={handleStartOver}
                variant="outline"
                className="px-8"
              >
                Start Over
              </Button>
            </div>
          </>
        )}

        {/* Empty State */}
        {!generated && !loading && (
          <Card className="bg-card/75 backdrop-blur-md border-white/20 shadow-xl">
            <CardContent className="py-12 text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Ready to create amazing LinkedIn content?</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Enter your topic above, select a tone, and let AI generate a professional post with a custom visual in seconds.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Agent Info */}
        <Card className="mt-8 bg-card/50 backdrop-blur-sm border-white/10 shadow-md">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="text-xs text-muted-foreground">
                  <span className="font-medium">Powered by:</span> LinkedIn Post Generator Agent
                </div>
                {loading && (
                  <Badge variant="secondary" className="text-xs">
                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                    Generating...
                  </Badge>
                )}
                {generated && !loading && (
                  <Badge variant="default" className="text-xs bg-primary/20 text-primary border-primary/30">
                    Ready
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
