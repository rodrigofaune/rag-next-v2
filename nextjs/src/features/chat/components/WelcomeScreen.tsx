'use client';

import React from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader 
} from '@/shared/ui/card';
import {
  Building,
  CreditCard,
  Shield,
  FileText,
  Search,
  HelpCircle,
  Target,
  CheckCircle,
  DollarSign,
  Users,
  Phone,
  MessageCircle,
} from 'lucide-react';

interface WelcomeScreenProps {
  onSuggestionClick: (message: string) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSuggestionClick }) => {
  const bankingSuggestions = [
    {
      category: "Productos Bancarios",
      icon: <CreditCard className="h-5 w-5" />,
      color: "from-blue-500 to-blue-600",
      suggestions: [
        "¿Cuáles son los requisitos para abrir una cuenta corriente?",
        "Explícame los tipos de tarjetas de crédito disponibles",
        "¿Qué documentos necesito para solicitar un préstamo hipotecario?",
        "¿Cuáles son las tasas de interés actuales para cuentas de ahorro?"
      ]
    },
    {
      category: "Procedimientos y Políticas",
      icon: <Shield className="h-5 w-5" />,
      color: "from-emerald-500 to-emerald-600",
      suggestions: [
        "Procedimiento para reclamos de tarjetas de crédito",
        "¿Cómo procesar una solicitud de crédito vehicular?",
        "Políticas de cumplimiento para operaciones internacionales",
        "Procedimiento de bloqueo y reposición de tarjetas"
      ]
    },
    {
      category: "Regulaciones y Normativas",
      icon: <FileText className="h-5 w-5" />,
      color: "from-amber-500 to-amber-600",
      suggestions: [
        "Normativas sobre prevención de lavado de dinero",
        "Regulaciones SBIF para operaciones bancarias",
        "Políticas de protección de datos del cliente",
        "Normativas sobre tasas de interés máximas"
      ]
    },
    {
      category: "Atención al Cliente",
      icon: <Phone className="h-5 w-5" />,
      color: "from-purple-500 to-purple-600",
      suggestions: [
        "¿Cómo manejar quejas de clientes sobre comisiones?",
        "Procedimiento para cambio de datos personales",
        "¿Qué hacer cuando un cliente olvida su clave?",
        "Protocolo de atención para adultos mayores"
      ]
    }
  ];

  const features = [
    {
      icon: <Search className="h-6 w-6" />,
      title: "Búsqueda Inteligente",
      description: "Accede a toda la documentación bancaria de forma instantánea",
      color: "text-blue-400"
    },
    {
      icon: <Target className="h-6 w-6" />,
      title: "Respuestas Precisas",
      description: "Obtén información específica para cada consulta de cliente",
      color: "text-emerald-400"
    },
    {
      icon: <CheckCircle className="h-6 w-6" />,
      title: "Información Actualizada",
      description: "Consulta siempre las políticas y procedimientos más recientes",
      color: "text-amber-400"
    }
  ];

  return (
    <div className="h-full flex items-center justify-center p-6">
      <div className="max-w-6xl w-full">
        {/* Main Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-2xl">
              <Building className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4 bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
            Asistente RAG - Contact Center Bancario
          </h1>
          <p className="text-xl text-slate-300 mb-2">
            Tu compañero inteligente para consultas bancarias
          </p>
          <p className="text-slate-400">
            Accede a toda la documentación del banco de forma inteligente y obtén respuestas precisas al instante
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {features.map((feature, index) => (
            <Card key={index} className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700/50 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6 text-center">
                <div className={`${feature.color} mb-4 flex justify-center`}>
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-400 text-sm">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Banking Suggestions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6 mb-8">
          {bankingSuggestions.map((category, categoryIndex) => (
            <Card key={categoryIndex} className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700/50 shadow-xl">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 bg-gradient-to-br ${category.color} rounded-full flex items-center justify-center shadow-md`}>
                    {category.icon}
                  </div>
                  <div>
                    <CardDescription className="text-slate-200 font-medium text-base">
                      {category.category}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-2">
                  {category.suggestions.map((suggestion, suggestionIndex) => (
                    <button
                      key={suggestionIndex}
                      onClick={() => onSuggestionClick(suggestion)}
                      className="w-full text-left p-3 rounded-lg bg-slate-800/50 border border-slate-700/30 hover:bg-slate-700/50 hover:border-slate-600/50 transition-all duration-200 text-slate-300 hover:text-white text-sm group"
                    >
                      <div className="flex items-center gap-2">
                        <MessageCircle className="h-4 w-4 text-slate-400 group-hover:text-blue-400 transition-colors" />
                        <span>{suggestion}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Tips */}
        <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700/30 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <HelpCircle className="h-5 w-5 text-blue-400" />
              <h3 className="text-lg font-semibold text-white">
                💡 Consejos para mejores resultados
              </h3>
            </div>
            <div className="grid md:grid-cols-2 gap-4 text-sm text-slate-300">
              <div>
                <span className="font-medium text-emerald-400">🎯 Sé específico:</span>
                <p>"¿Cuál es la tasa de la tarjeta de crédito Gold?" en lugar de "¿tasas de tarjetas?"</p>
              </div>
              <div>
                <span className="font-medium text-blue-400">📋 Menciona el contexto:</span>
                <p>"Para cliente con renta $500.000" o "Para sucursal Las Condes"</p>
              </div>
              <div>
                <span className="font-medium text-amber-400">🔍 Usa términos técnicos:</span>
                <p>CAE, CMF, SBIF, scoring crediticio, etc.</p>
              </div>
              <div>
                <span className="font-medium text-purple-400">⚡ Pregunta paso a paso:</span>
                <p>"¿Cuáles son los pasos para procesar un reclamo?"</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-slate-500 text-sm flex items-center justify-center gap-2">
            <Users className="h-4 w-4" />
            Diseñado especialmente para el equipo de Contact Center
          </p>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;