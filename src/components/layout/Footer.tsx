import React from 'react'

export function Footer() {
  return (
    <footer className="w-full py-8 border-t bg-card/50 backdrop-blur mt-auto">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-2">
            <span>ФЭИС, АСОИ, АС-63</span>
            <span className="hidden md:inline">•</span>
            <span>2026</span>
            <span className="hidden md:inline">•</span>
            <span>Соколова Маргарита Александровна</span>
          </div>
          <div className="text-center md:text-right italic max-w-md">
            Тема диплома: &quot;Веб-приложение для адаптивного обучения с элементами геймификации&quot;
          </div>
        </div>
      </div>
    </footer>
  )
}
