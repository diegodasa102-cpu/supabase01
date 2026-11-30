
require('dotenv').config();

const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const morgan = require('morgan');
const cors = require('cors');

const app = express();

// CONFIGURAÇÕES
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CONEXÃO COM O SUPABASE
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('ERRO: SUPABASE_URL ou SUPABASE_KEY não configurada no .env');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// ROTA INICIAL
app.get('/', (req, res) => {
    res.send('API do Supabase funcionando!');
});

// 1. LISTAR TODOS OS PRODUTOS
app.get('/products', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('id', { ascending: true });

        if (error) {
            console.error('Erro ao listar produtos:', error.message);
            return res.status(500).json({ error: error.message });
        }

        return res.status(200).json(data);

    } catch (error) {
        console.error('Erro inesperado:', error);
        return res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// 2. CONSULTAR PRODUTO PELO ID
app.get('/products/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('id', id)
            .maybeSingle();

        if (error) {
            console.error('Erro ao consultar produto:', error.message);
            return res.status(500).json({ error: error.message });
        }

        if (!data) {
            return res.status(404).json({
                message: 'Produto não encontrado'
            });
        }

        return res.status(200).json(data);

    } catch (error) {
        console.error('Erro inesperado:', error);
        return res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// 3. CADASTRAR PRODUTO
app.post('/products', async (req, res) => {
    try {
        const { name, description, price } = req.body;

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            typeof description !== 'string' ||
            !description.trim() ||
            price === undefined ||
            price === null ||
            price === '' ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0
        ) {
            return res.status(400).json({
                error: 'Informe nome, descrição e preço válido'
            });
        }

        const { data, error } = await supabase
            .from('products')
            .insert({
                name: name.trim(),
                description: description.trim(),
                price: Number(price)
            })
            .select()
            .single();

        if (error) {
            console.error('Erro ao cadastrar produto:', error.message);
            return res.status(500).json({ error: error.message });
        }

        return res.status(201).json({
            message: 'Produto cadastrado com sucesso',
            product: data
        });

    } catch (error) {
        console.error('Erro inesperado:', error);
        return res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// 4. ATUALIZAR PRODUTO
app.put('/products/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { name, description, price } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            typeof description !== 'string' ||
            !description.trim() ||
            price === undefined ||
            price === null ||
            price === '' ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0
        ) {
            return res.status(400).json({
                error: 'Informe nome, descrição e preço válido'
            });
        }

        const { data, error } = await supabase
            .from('products')
            .update({
                name: name.trim(),
                description: description.trim(),
                price: Number(price)
            })
            .eq('id', id)
            .select()
            .maybeSingle();

        if (error) {
            console.error('Erro ao atualizar produto:', error.message);
            return res.status(500).json({ error: error.message });
        }

        if (!data) {
            return res.status(404).json({
                message: 'Produto não encontrado'
            });
        }

        return res.status(200).json({
            message: 'Produto atualizado com sucesso',
            product: data
        });

    } catch (error) {
        console.error('Erro inesperado:', error);
        return res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// 5. EXCLUIR PRODUTO
app.delete('/products/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        const { data, error } = await supabase
            .from('products')
            .delete()
            .eq('id', id)
            .select()
            .maybeSingle();

        if (error) {
            console.error('Erro ao excluir produto:', error.message);
            return res.status(500).json({ error: error.message });
        }

        if (!data) {
            return res.status(404).json({
                message: 'Produto não encontrado ou sem permissão para excluir'
            });
        }

        return res.status(200).json({
            message: 'Produto excluído com sucesso',
            product: data
        });

    } catch (error) {
        console.error('Erro inesperado:', error);
        return res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// INICIAR SERVIDOR
const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor backend funcionando na porta ${PORT}`);
});
