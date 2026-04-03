<template>
  <div class="h-screen p-2 md:p-4">
    <main class="mx-auto flex h-full w-full max-w-4xl flex-col rounded-3xl border border-base-300/60 bg-base-100/95 shadow-2xl backdrop-blur">
      <header class="flex items-center border-b border-base-300/70 p-4 md:p-5">
        <div class="flex items-center gap-3">
          <div class="avatar placeholder">
            <div class="w-11 rounded-xl bg-primary text-primary-content">
              <span class="text-sm font-semibold">PD</span>
            </div>
          </div>
          <div>
            <h1 class="chat-title text-xl font-semibold md:text-2xl">产品讨论群</h1>
            <p class="text-xs text-base-content/70 md:text-sm">23 人在线</p>
          </div>
        </div>
      </header>

      <section class="flex-1 space-y-4 overflow-y-auto px-4 py-5 md:px-6">
        <div class="divider text-xs font-medium text-base-content/50">今天 09:42</div>

        <div class="chat chat-start">
          <div class="avatar chat-image placeholder">
            <div class="w-10 rounded-xl bg-accent text-accent-content">
              <span class="text-xs font-semibold">LY</span>
            </div>
          </div>
          <div class="chat-header text-sm font-semibold">刘洋 <time class="ml-1 text-xs font-normal opacity-50">09:43</time></div>
          <div class="chat-bubble rounded-2xl bg-base-200 text-base-content">今晚上线的 onboarding 页面，我把关键动线再压缩了一步。</div>
        </div>

        <div class="chat chat-start">
          <div class="avatar chat-image placeholder">
            <div class="w-10 rounded-xl bg-warning text-warning-content">
              <span class="text-xs font-semibold">MX</span>
            </div>
          </div>
          <div class="chat-header text-sm font-semibold">明轩 <time class="ml-1 text-xs font-normal opacity-50">09:45</time></div>
          <div class="chat-bubble rounded-2xl bg-base-200 text-base-content">赞同，另外首屏 CTA 建议保持单一按钮，减少选择压力。</div>
        </div>

        <div class="chat chat-end">
          <div class="avatar chat-image placeholder">
            <div class="w-10 rounded-xl bg-primary text-primary-content">
              <span class="text-xs font-semibold">你</span>
            </div>
          </div>
          <div class="chat-header text-sm font-semibold">我 <time class="ml-1 text-xs font-normal opacity-50">09:47</time></div>
          <div class="chat-bubble rounded-2xl bg-primary text-primary-content">OK，我把首屏文案精简成一行价值点，10 分钟后发预览链接。</div>
          <div class="chat-footer text-xs opacity-60">已读 8</div>
        </div>

        <div class="chat chat-start">
          <div class="avatar chat-image placeholder">
            <div class="w-10 rounded-xl bg-success text-success-content">
              <span class="text-xs font-semibold">QY</span>
            </div>
          </div>
          <div class="chat-header text-sm font-semibold">青瑶 <time class="ml-1 text-xs font-normal opacity-50">09:52</time></div>
          <div class="chat-bubble rounded-2xl bg-base-200 text-base-content">我补一版移动端安全区适配，避免底部输入区被遮挡。</div>
        </div>
      </section>

      <footer class="border-t border-base-300/70 p-4 md:p-5">
        <div class="rounded-2xl border border-base-300 bg-base-200/70 p-3">
          <div class="mb-2 flex items-center justify-between text-xs text-base-content/60">
            <span>发送到 #产品讨论</span>
            <span>Ctrl + Enter 发送</span>
          </div>
          <textarea class="textarea h-24 w-full resize-none rounded-xl border-base-300 bg-base-100" placeholder="输入消息内容..."></textarea>
          <div class="mt-3 flex items-center justify-end">
            <button class="btn btn-sm rounded-xl btn-primary" type="button">发送消息</button>
          </div>
        </div>
      </footer>
    </main>
  </div>
</template>
