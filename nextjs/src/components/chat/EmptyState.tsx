"use client";

import { CreditCard, Building, Shield } from "lucide-react";

/**
 * EmptyState - Asistente Contact Center Bancario welcome screen
 * Extracted from ChatMessagesView empty state section
 * Displays when no messages exist in the current session
 */
export function EmptyState(): React.JSX.Element {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 text-center min-h-[60vh]">
      <div className="max-w-4xl w-full space-y-8">
        {/* Main header */}
        <div className="space-y-4">
          <div className="flex items-center justify-center space-x-3">
            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-blue-600" />
            </div>
            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
              <Building className="w-6 h-6 text-blue-600" />
            </div>
            <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-800">Consultas Productos Bancarios</h1>
          <p className="text-xl text-gray-600">Powered by Google Gemini</p>
        </div>

        {/* Description */}
        <div className="space-y-4">
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Obtén información detallada sobre nuestros productos bancarios, 
            requisitos, beneficios y procedimientos para ayudarte a tomar 
            las mejores decisiones financieras.
          </p>
        </div>

        {/* Feature highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
          <div className="space-y-3">
            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mx-auto">
              <CreditCard className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-blue-700">Productos de Crédito</h3>
            <p className="text-sm text-gray-600">
              Información sobre créditos hipotecarios, de consumo y tarjetas
            </p>
          </div>
          <div className="space-y-3">
            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mx-auto">
              <Building className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-blue-700">Cuentas y Depósitos</h3>
            <p className="text-sm text-gray-600">
              Cuentas corrientes, de ahorro y depósitos a plazo
            </p>
          </div>
          <div className="space-y-3">
            <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center mx-auto">
              <Shield className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-green-700">Seguros y Protección</h3>
            <p className="text-sm text-gray-600">
              Seguros de vida, hogar y protección financiera
            </p>
          </div>
        </div>

        {/* Try asking about section */}
        <div className="space-y-4">
          <p className="text-gray-600">Prueba preguntando sobre:</p>
          <div className="flex flex-wrap gap-2 justify-center">
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
              Requisitos crédito hipotecario
            </span>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
              Tipos de cuenta corriente
            </span>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
              Beneficios tarjeta de crédito
            </span>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
              Seguros disponibles
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
