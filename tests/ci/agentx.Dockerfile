# Appended to the functional CPU base. Only the dependency manifest enters this image.
COPY requirements.txt /tmp/agentx.txt
RUN python3 -m venv /home/runner/agentx \
    && /home/runner/agentx/bin/pip install --disable-pip-version-check --no-cache-dir -r /tmp/agentx.txt
ENV AGENTX_TEST_PYTHON=/home/runner/agentx/bin/python
