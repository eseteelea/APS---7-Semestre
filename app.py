from flask import Flask, render_template, request, redirect, url_for, flash, session, jsonify
from supabase import create_client, Client
from datetime import datetime


app = Flask(__name__)
app.secret_key = 'chave_secreta_segura_tcc'

# Configuração do Supabase
SUPABASE_URL = "https://oknkyuwgwyynxobpiebr.supabase.co"
SUPABASE_KEY = "sb_publishable_CRTPHglDCtfugrWUx6C7Nw_GwMmmNOs"
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# --- FUNÇÕES AUXILIARES ---
def registrar_log(email, acao, detalhes=""):
    try:
        supabase.table("logs_acesso").insert({
            "usuario_email": email,
            "acao": acao,
            "detalhes": detalhes
        }).execute()
    except Exception as e:
        print(f"Erro ao registrar log: {e}")

# --- ROTAS DE NAVEGAÇÃO ---
@app.route('/')
def home():
    return render_template('login.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        email = request.form.get('usuario')
        senha = request.form.get('senha')
        
        print(f"DEBUG: Tentando login com E-mail: {email} e Senha: {senha}")
        
        try:
            response = supabase.table("perfis_usuarios").select("*").eq("email", email).single().execute()
            user = response.data
            
            print(f"DEBUG: Usuário encontrado no banco: {user}")
            
            if user and user['senha'] == senha:
                print("DEBUG: Senha correta! Redirecionando...")
                session['email'] = email
                return redirect(url_for('dashboard'))
            else:
                print("DEBUG: Senha incorreta ou usuário não existe.")
                return "Usuário ou senha inválidos", 401
                
        except Exception as e:
            print(f"DEBUG: ERRO NO BANCO DE DADOS: {e}")
            return f"Erro no banco: {e}", 500
            
    return render_template('login.html')


# --- FUNÇÃO DE SESSÃO PARA O TRIGGER ---
def configurar_contexto_banco():
    """Define o e-mail do usuário na sessão do banco para o trigger de auditoria."""
    email = session.get('email', 'sistema@safehealth.com')
    try:
        # Nota: O uso de rpc('set_config') depende de você ter configurado 
        # a função no Supabase. Se preferir algo mais simples, você pode 
        # apenas garantir que o trigger capture o usuário de outra forma.
        supabase.rpc('set_config', {
            'name': 'app.current_user_email', 
            'value': email, 
            'is_local': True
        }).execute()
    except Exception as e:
        print(f"Nota: Contexto de banco não definido (isso é esperado se a função RPC não existir): {e}")


@app.route('/dashboard')
def dashboard():
    configurar_contexto_banco() # Ativa o rastreio
    try:
        count_pacientes = supabase.table("pacientes").select("*", count="exact").execute().count or 0
        count_logs = supabase.table("logs_acesso").select("*", count="exact").execute().count or 0
        return render_template('dashboard.html', total_pacientes=count_pacientes, total_logs=count_logs, data_atual=datetime.now().strftime('%d/%m/%Y'))
    except:
        return render_template('dashboard.html', total_pacientes=0, total_logs=0)
    


@app.route('/admin')
def admin():
    return render_template('administrador.html')

@app.route('/usuarios')
def usuarios():
    return render_template('gestao_usuarios.html')

@app.route('/relatorios')
def relatorios():
    return render_template('relatorios.html')

# --- ROTAS DE API E PROCESSAMENTO ---

@app.route('/api/recuperar_senha', methods=['POST'])
def recuperar_senha():
    data = request.json
    cpf = data.get('cpf')
    
    try:
        # Verifica se o CPF existe na base de colaboradores/usuários
        response = supabase.table("perfis_usuarios").select("email").eq("cpf", cpf).maybe_single().execute()
        
        if response.data:
            # Aqui você integraria com um serviço de e-mail (ex: SendGrid/Mailgun)
            return jsonify({"status": "sucesso", "mensagem": "Instruções enviadas para o e-mail cadastrado."}), 200
        else:
            return jsonify({"status": "erro", "mensagem": "CPF não encontrado na base de registros."}), 404
    except Exception as e:
        return jsonify({"status": "erro", "mensagem": "Falha no serviço de recuperação."}), 500

@app.route('/logs')
def ver_logs():
    try:
        response = supabase.table("logs_acesso").select("*").order("data_hora", desc=True).execute()
        return render_template('logs.html', logs=response.data)
    except:
        return render_template('logs.html', logs=[])

if __name__ == '__main__':
    app.run(debug=True)