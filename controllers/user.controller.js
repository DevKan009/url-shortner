import db from '../drizzle/index.js';
import { userTable } from '../models/user.model.js';
import { urlTable } from '../models/url.model.js';
import { eq, and } from 'drizzle-orm';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';
/**
 * 
 * @param {import('express').Request} req 
 * @param {import('express').Response} res 
 * @returns 
 */
export const signup = async function (req, res) {
    const { name, email, password } = req.body;

    const [existingUser] = await db.select().from(userTable).where(
        eq(userTable.email, email)
    );
    if (existingUser) {
        return res
            .status(401)
            .json({ error: `User with email ${email} already exists` });
    }
    const saltRound = 10;
    const hashedPassword = await bcrypt.hash(password, saltRound);

    const user = await db.insert(userTable).values({
        name,
        email,
        password: hashedPassword,

    }).returning({
        id: userTable.id,
    });

    return res
        .status(201)
        .json({ status: 'success', user: user.id });

}

export const login = async function (req, res) {
    const { email, password } = req.body;

    const [user] = await db.select().from(userTable).where(
        eq(userTable.email, email)
    );
    if (!user) {
        return res.status(401).json({ error: `User with email${email} does not exist` });
    };
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
        return res.status(401).json({ error: "Incorrect Password!" });
    }

    const payload = {
        id: user.id,
        name: user.name,
        email: user.email,
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET);

    return res.status(200).json({
        status: "loggedIn ",
        token
    });

}

export const shorten = async function (req, res) {
    // res.status(201).json({msg:"hwelo"});
    const { url } = req.body;
    const { email } = req.user;
    const { id } = req.user;

    console.log(url)
    console.log(id)
    console.log(email)

    if (!url) {
        return res.status(400).json({ error: "send url to convert" });
    };
    const [existingUrl] = await db.select({
        userId: urlTable.userId,
        url: urlTable.url,
        short: urlTable.short,
        email: userTable.email
    }).from(urlTable)
        .innerJoin(userTable, eq(urlTable.userId, userTable.id))
        .where(and(
            eq(userTable.email, email),
            eq(urlTable.url, url)
        ));
    console.log(existingUrl);

    if (existingUrl) {
        return res.status(200).json({ short: existingUrl.short });
    }
    const shortCode = nanoid(8);
    const [current] = await db.insert(urlTable).values({
        url: url,
        short: shortCode,
        userId: id,
    }).returning({
        id: urlTable.id,
        url: urlTable.short,
    });
    return res
        .status(201)
        .json({
            status: "success",
            url: current.url,
            urlId: current.id,
        });
}

export const short = async function (req, res) {
    const codeheader = req.params.shortcode;
    const code = codeheader.slice(1);
    if (!code) {
        return res.status(400).json({ error: "Invalid code " });
    };
    console.log(code);
    const [url] = await db.select().from(urlTable).where(
        eq(code, urlTable.short)
    );
    console.log(url);
    if (!url) {
        return res.status(400).json({ error: "Invalid url" });
    };
    return res.redirect(url.url);
}

export const getAllurls = async function (req, res) {
    const { id } = req.user;
    const urls = await db.select().from(urlTable).where(
        eq(urlTable.userId, id)
    );
    if (!(urls.length > 0)) {
        return res.status(404).json({ error: "NO URLs associated with this user " })
    };
    return res.status(200).json({
        url: urls,
    });
};

export const deleteUrl = async function (req, res) {
    const { id } = req.user;
    const codeheader = req.params.id;
    console.log(codeheader);
    const code = codeheader.slice(1);
    const owns = db.select().from(urlTable).where(
        and(
            eq(urlTable.userId, id),
            eq(urlTable.short, code)
        )
    );
    if (!owns) {
        return res.status(401).json({ error: "URl does not exist" });
    };
    await db.delete(urlTable).where(
        and(
            eq(urlTable.userId, id),
            eq(urlTable.short, code)
        )
    );
    return res.status(200).json({ status: "URL deleted successfully!"});

};